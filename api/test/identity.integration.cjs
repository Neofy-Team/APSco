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
