const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const { AccessTokens } = require('../dist/modules/identity/access-tokens');
const { IdentityRepository } = require('../dist/modules/identity/identity.repository');
const { createTestDatabase } = require('./support/postgres.cjs');

const sha256 = value => createHash('sha256').update(value).digest();

test('identity repository persists accounts, enforces case-insensitive uniqueness, and rotates refresh tokens atomically', async t => {
  const database = await createTestDatabase(t);
  await database.migrate('up');
  const { pool } = database;
  const repo = new IdentityRepository(pool);
  const accessTokens = new AccessTokens(pool);

  const account = await repo.createCustomerAccount({
    email: 'Alice@Example.test',
    name: 'Alice',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$test$hash',
  });
  assert.equal(account.role, 'customer');

  await assert.rejects(
    repo.createCustomerAccount({ email: 'alice@example.test', name: 'Duplicate', passwordHash: '$argon2id$hash' }),
    { code: '23505', constraint: 'accounts_email_unique' },
  );

  const raceResults = await Promise.allSettled([
    repo.createCustomerAccount({ email: 'Race@Example.test', name: 'Race 1', passwordHash: '$argon2id$hash' }),
    repo.createCustomerAccount({ email: 'race@example.test', name: 'Race 2', passwordHash: '$argon2id$hash' }),
  ]);
  assert.equal(raceResults.filter(r => r.status === 'fulfilled').length, 1);
  assert.equal(raceResults.filter(r => r.status === 'rejected' && r.reason.code === '23505').length, 1);

  const loginRow = await repo.findAccountForLogin('ALICE@example.test');
  assert.equal(loginRow.id, account.id);
  assert.equal(loginRow.disabledAt, null);

  const access0 = randomBytes(32).toString('base64url');
  const refresh0 = randomBytes(48).toString('base64url');
  const familyId = randomUUID();
  await repo.issueSessionTokens({
    accountId: account.id,
    familyId,
    accessTokenHash: sha256(access0),
    accessTtlSeconds: 600,
    refreshTokenHash: sha256(refresh0),
    refreshTtlSeconds: 3600,
  });

  assert.deepEqual(await accessTokens.authenticate(`Bearer ${access0}`), account);
  await assert.rejects(accessTokens.authenticate(`Bearer ${refresh0}`), { status: 401 });

  const access1 = randomBytes(32).toString('base64url');
  const refresh1 = randomBytes(48).toString('base64url');
  const firstRotation = await repo.rotateRefreshToken({
    currentRefreshHash: sha256(refresh0),
    newAccessHash: sha256(access1),
    accessTtlSeconds: 600,
    newRefreshHash: sha256(refresh1),
    refreshTtlSeconds: 3600,
  });
  assert.deepEqual(firstRotation, { rotated: true, accountId: account.id });
  assert.deepEqual(await accessTokens.authenticate(`Bearer ${access1}`), account);

  // Concurrent rotation of refresh1 allows at most one success.
  const access2a = randomBytes(32).toString('base64url');
  const refresh2a = randomBytes(48).toString('base64url');
  const access2b = randomBytes(32).toString('base64url');
  const refresh2b = randomBytes(48).toString('base64url');
  const concurrent = await Promise.all([
    repo.rotateRefreshToken({
      currentRefreshHash: sha256(refresh1),
      newAccessHash: sha256(access2a),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(refresh2a),
      refreshTtlSeconds: 3600,
    }),
    repo.rotateRefreshToken({
      currentRefreshHash: sha256(refresh1),
      newAccessHash: sha256(access2b),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(refresh2b),
      refreshTtlSeconds: 3600,
    }),
  ]);
  assert.equal(concurrent.filter(r => r.rotated).length, 1);
  assert.deepEqual(concurrent.filter(r => !r.rotated), [{ rotated: false, reason: 'reused' }]);

  // Reusing refresh0 revokes the entire family, blocking refresh2a/refresh2b as well.
  const winnerRefresh = concurrent[0].rotated ? refresh2a : refresh2b;
  const familyCheck = await repo.rotateRefreshToken({
    currentRefreshHash: sha256(winnerRefresh),
    newAccessHash: sha256(randomBytes(32).toString('base64url')),
    accessTtlSeconds: 600,
    newRefreshHash: sha256(randomBytes(48).toString('base64url')),
    refreshTtlSeconds: 3600,
  });
  assert.deepEqual(familyCheck, { rotated: false, reason: 'revoked' });

  // Expired refresh token is rejected.
  const expiredRefresh = randomBytes(48).toString('base64url');
  await pool.query(
    `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at)
     VALUES ($1, $2, $3, now() - interval '1 second')`,
    [sha256(expiredRefresh), account.id, randomUUID()],
  );
  assert.deepEqual(
    await repo.rotateRefreshToken({
      currentRefreshHash: sha256(expiredRefresh),
      newAccessHash: sha256(randomBytes(32).toString('base64url')),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(randomBytes(48).toString('base64url')),
      refreshTtlSeconds: 3600,
    }),
    { rotated: false, reason: 'expired' },
  );

  // Disabled account blocks both access tokens and refresh tokens.
  const activeRefresh = randomBytes(48).toString('base64url');
  await pool.query(
    `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at)
     VALUES ($1, $2, $3, now() + interval '1 hour')`,
    [sha256(activeRefresh), account.id, randomUUID()],
  );
  await pool.query('UPDATE accounts SET disabled_at = now() WHERE id = $1', [account.id]);
  await assert.rejects(accessTokens.authenticate(`Bearer ${access1}`), { status: 401 });
  assert.deepEqual(
    await repo.rotateRefreshToken({
      currentRefreshHash: sha256(activeRefresh),
      newAccessHash: sha256(randomBytes(32).toString('base64url')),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(randomBytes(48).toString('base64url')),
      refreshTtlSeconds: 3600,
    }),
    { rotated: false, reason: 'disabled' },
  );
});

function createDeferred() {
  let resolve;
  const promise = new Promise(r => {
    resolve = r;
  });
  return { promise, resolve };
}

function createCommitPausedRepo(pool) {
  const pausedAtCommit = createDeferred();
  const allowCommit = createDeferred();
  let backendPid;

  const controlledDatabase = {
    async connect() {
      const client = await pool.connect();
      const { rows: [info] } = await client.query('SELECT pg_backend_pid() AS pid');
      backendPid = info.pid;
      const originalQuery = client.query.bind(client);

      return new Proxy(client, {
        get(target, prop, receiver) {
          if (prop === 'query') {
            return async (sql, values) => {
              if (typeof sql === 'string' && sql.trim().toUpperCase() === 'COMMIT') {
                pausedAtCommit.resolve(backendPid);
                await allowCommit.promise;
              }
              return originalQuery(sql, values);
            };
          }
          const value = Reflect.get(target, prop, receiver);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
    },
  };

  return {
    repo: new IdentityRepository(controlledDatabase),
    waitUntilReadyToCommit: () => pausedAtCommit.promise,
    releaseCommit: () => allowCommit.resolve(),
  };
}

async function waitForBlockedWaiter(pool, blockerPid) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const { rows } = await pool.query(
      'SELECT 1 FROM pg_stat_activity WHERE $1::int = ANY(pg_blocking_pids(pid))',
      [blockerPid],
    );
    if (rows.length > 0) return;
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  throw new Error(`Timed out waiting for PostgreSQL session to block on pid ${blockerPid}`);
}

async function runOverlappedFamilyCalls(pool, runPaused, runWaiter) {
  const paused = createCommitPausedRepo(pool);
  const pausedPromise = runPaused(paused.repo);
  let waiterPromise;
  let waiterSettledEarly = false;

  try {
    const blockerPid = await Promise.race([
      paused.waitUntilReadyToCommit(),
      pausedPromise.then(() => {
        throw new Error('Paused transaction completed without reaching COMMIT');
      }),
    ]);

    waiterPromise = runWaiter().then(result => {
      waiterSettledEarly = true;
      return result;
    });

    await waitForBlockedWaiter(pool, blockerPid);
    assert.equal(waiterSettledEarly, false);
  } finally {
    paused.releaseCommit();
    await Promise.allSettled([pausedPromise, waiterPromise].filter(Boolean));
  }

  return Promise.all([pausedPromise, waiterPromise]);
}

test('identity repository serializes overlapping rotation and replay revocation across distinct tokens in one family', async t => {
  const database = await createTestDatabase(t);
  await database.migrate('up');
  const { pool } = database;
  const repo = new IdentityRepository(pool);

  const account = await repo.createCustomerAccount({
    email: 'family-consistency@example.test',
    name: 'Family Consistency',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$test$hash',
  });

  const makeRefreshArgs = currentRefresh => ({
    currentRefreshHash: sha256(currentRefresh),
    newAccessHash: sha256(randomBytes(32).toString('base64url')),
    accessTtlSeconds: 600,
    newRefreshHash: sha256(randomBytes(48).toString('base64url')),
    refreshTtlSeconds: 3600,
  });

  // 1. Overlapping rotation commits a successor while replay is waiting on the family lock;
  // replay must observe and revoke the new successor token as well.
  const family1 = randomUUID();
  const f1Used = randomBytes(48).toString('base64url');
  const f1Active = randomBytes(48).toString('base64url');
  await pool.query(
    `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at, used_at)
     VALUES ($1, $2, $3, now() + interval '1 hour', now() - interval '1 minute'),
            ($4, $2, $3, now() + interval '1 hour', NULL)`,
    [sha256(f1Used), account.id, family1, sha256(f1Active)],
  );

  const f1Successor = randomBytes(48).toString('base64url');
  const [rotationResult, replayResult] = await runOverlappedFamilyCalls(
    pool,
    pausedRepo => pausedRepo.rotateRefreshToken({
      currentRefreshHash: sha256(f1Active),
      newAccessHash: sha256(randomBytes(32).toString('base64url')),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(f1Successor),
      refreshTtlSeconds: 3600,
    }),
    () => repo.rotateRefreshToken(makeRefreshArgs(f1Used)),
  );
  assert.deepEqual(rotationResult, { rotated: true, accountId: account.id });
  assert.deepEqual(replayResult, { rotated: false, reason: 'reused' });

  const { rows: [f1Stats] } = await pool.query(
    `SELECT count(*)::int AS total,
            count(*) FILTER (WHERE revoked_at IS NULL)::int AS unrevoked
     FROM account_refresh_tokens
     WHERE family_id = $1`,
    [family1],
  );
  assert.deepEqual(f1Stats, { total: 3, unrevoked: 0 });
  assert.deepEqual(await repo.rotateRefreshToken(makeRefreshArgs(f1Successor)), { rotated: false, reason: 'revoked' });

  // 2. Overlapping replay revokes the family while rotation waits on the family lock;
  // rotation must recheck state under the lock and must not mint a successor.
  const family2 = randomUUID();
  const f2Used = randomBytes(48).toString('base64url');
  const f2Active = randomBytes(48).toString('base64url');
  await pool.query(
    `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at, used_at)
     VALUES ($1, $2, $3, now() + interval '1 hour', now() - interval '1 minute'),
            ($4, $2, $3, now() + interval '1 hour', NULL)`,
    [sha256(f2Used), account.id, family2, sha256(f2Active)],
  );

  const [f2ReplayResult, f2RotateResult] = await runOverlappedFamilyCalls(
    pool,
    pausedRepo => pausedRepo.rotateRefreshToken(makeRefreshArgs(f2Used)),
    () => repo.rotateRefreshToken(makeRefreshArgs(f2Active)),
  );
  assert.deepEqual(f2ReplayResult, { rotated: false, reason: 'reused' });
  assert.deepEqual(f2RotateResult, { rotated: false, reason: 'revoked' });

  const { rows: [f2Stats] } = await pool.query(
    `SELECT count(*)::int AS total,
            count(*) FILTER (WHERE revoked_at IS NULL)::int AS unrevoked
     FROM account_refresh_tokens
     WHERE family_id = $1`,
    [family2],
  );
  assert.deepEqual(f2Stats, { total: 2, unrevoked: 0 });

  // 3. Unpaused concurrent execution on distinct tokens in one family never leaves any unrevoked token.
  const family3 = randomUUID();
  const f3Used = randomBytes(48).toString('base64url');
  const f3Active = randomBytes(48).toString('base64url');
  const f3Successor = randomBytes(48).toString('base64url');
  await pool.query(
    `INSERT INTO account_refresh_tokens (token_hash, account_id, family_id, expires_at, used_at)
     VALUES ($1, $2, $3, now() + interval '1 hour', now() - interval '1 minute'),
            ($4, $2, $3, now() + interval '1 hour', NULL)`,
    [sha256(f3Used), account.id, family3, sha256(f3Active)],
  );

  const [f3RotateResult, f3ReplayResult] = await Promise.all([
    repo.rotateRefreshToken({
      currentRefreshHash: sha256(f3Active),
      newAccessHash: sha256(randomBytes(32).toString('base64url')),
      accessTtlSeconds: 600,
      newRefreshHash: sha256(f3Successor),
      refreshTtlSeconds: 3600,
    }),
    repo.rotateRefreshToken(makeRefreshArgs(f3Used)),
  ]);
  assert.deepEqual(f3ReplayResult, { rotated: false, reason: 'reused' });
  assert.ok(
    (f3RotateResult.rotated && f3RotateResult.accountId === account.id) ||
    (!f3RotateResult.rotated && f3RotateResult.reason === 'revoked'),
  );

  const { rows: [f3Stats] } = await pool.query(
    `SELECT count(*) FILTER (WHERE revoked_at IS NULL)::int AS unrevoked
     FROM account_refresh_tokens
     WHERE family_id = $1`,
    [family3],
  );
  assert.deepEqual(f3Stats, { unrevoked: 0 });
  assert.deepEqual(await repo.rotateRefreshToken(makeRefreshArgs(f3Successor)), {
    rotated: false,
    reason: f3RotateResult.rotated ? 'revoked' : 'unknown',
  });
});
