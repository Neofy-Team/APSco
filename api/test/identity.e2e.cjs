const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash, randomBytes, randomUUID } = require('node:crypto');
const argon2 = require('argon2');
const { createTestDatabase } = require('./support/postgres.cjs');

const sha256 = value => createHash('sha256').update(value).digest();

test('identity HTTP endpoints support registration, login, /me, refresh rotation, and admin isolation', async t => {
  const database = await createTestDatabase(t);
  await database.migrate('up');
  await database.seedCatalog();
  const { pool } = database;

  // Provision a token-only admin matching README instructions.
  const adminToken = randomBytes(32).toString('base64url');
  const { rows: [provisionedAdmin] } = await pool.query(
    `INSERT INTO accounts (email, name, password_hash, role)
     VALUES ('catalog-admin@example.test', 'Catalog Admin', 'disabled:catalog-token-only', 'admin')
     RETURNING id, email, name, role`,
  );
  await pool.query(
    "INSERT INTO account_access_tokens (token_hash, account_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')",
    [sha256(adminToken), provisionedAdmin.id],
  );

  const origin = 'https://shop.example.test';
  const config = {
    DATABASE_URL: database.url,
    CORS_ORIGINS: origin,
    ACCESS_TOKEN_TTL_SECONDS: '300',
    REFRESH_TOKEN_TTL_SECONDS: '3600',
    AUTH_REGISTER_RATE_LIMIT_MAX: '100',
    AUTH_LOGIN_RATE_LIMIT_MAX: '100',
    AUTH_REFRESH_RATE_LIMIT_MAX: '100',
  };
  for (const [key, value] of Object.entries(config)) {
    const previous = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[key];
      else process.env[key] = previous;
    });
  }

  const { createApp } = require('../dist/create-app');
  const app = await createApp();
  t.after(() => app.close());
  await app.listen(0, '127.0.0.1');
  const root = `${await app.getUrl()}/api/v1`;

  async function request(method, path, status, { token, body } = {}) {
    const headers = { Origin: origin };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(root + path, {
      method,
      headers,
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
    const raw = await response.text();
    assert.equal(response.status, status, `${method} ${path}: ${raw}`);
    return { json: JSON.parse(raw), raw, headers: response.headers };
  }

  const password12 = 'twelve-chars';
  const password128 = 'x'.repeat(128);

  await t.test('POST /api/v1/auth/register validates inputs, stores Argon2id hashes, and handles case conflicts', async () => {
    for (const invalid of [
      {},
      [],
      { email: 'bad', name: 'Alice', password: password12 },
      { email: 'alice@example.test', name: '', password: password12 },
      { email: 'alice@example.test', name: '   ', password: password12 },
      { email: 'alice@example.test', name: 'Alice', password: 'eleven-char' },
      { email: 'alice@example.test', name: 'Alice', password: 'x'.repeat(129) },
      { email: 'alice@example.test', name: 'Alice', password: password12, role: 'admin' },
    ]) {
      await request('POST', '/auth/register', 400, { body: invalid });
    }

    const { json: registered, raw } = await request('POST', '/auth/register', 201, {
      body: { email: 'Alice@Example.test', name: 'Alice', password: password12 },
    });
    assert.deepEqual(Object.keys(registered).sort(), ['email', 'id', 'name', 'role']);
    assert.equal(registered.email, 'Alice@Example.test');
    assert.equal(registered.name, 'Alice');
    assert.equal(registered.role, 'customer');
    assert.equal(raw.includes(password12), false);
    assert.equal(raw.includes('$argon2'), false);

    const { rows: [stored] } = await pool.query('SELECT password_hash FROM accounts WHERE id = $1', [registered.id]);
    assert.match(stored.password_hash, /^\$argon2id\$v=19\$m=65536,t=3,p=4\$/);
    assert.equal(await argon2.verify(stored.password_hash, password12), true);
    assert.equal(await argon2.verify(stored.password_hash, 'wrong-password'), false);

    await request('POST', '/auth/register', 409, {
      body: { email: 'alice@example.test', name: 'Duplicate', password: password12 },
    });

    await request('POST', '/auth/register', 201, {
      body: { email: 'max@example.test', name: 'Max', password: password128 },
    });

    const raceResponses = await Promise.all([
      fetch(`${root}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'Race@Example.test', name: 'Race 1', password: password12 }),
      }),
      fetch(`${root}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'race@example.test', name: 'Race 2', password: password12 }),
      }),
    ]);
    const statuses = raceResponses.map(res => res.status).sort((a, b) => a - b);
    assert.deepEqual(statuses, [201, 409]);
  });

  let aliceTokens;

  await t.test('POST /api/v1/auth/login verifies credentials, issues hashed tokens, and blocks disabled logins', async () => {
    for (const invalid of [
      {},
      { email: 'not-email', password: password12 },
      { email: 'alice@example.test', password: '' },
      { email: 'alice@example.test', password: password12, extra: true },
    ]) {
      await request('POST', '/auth/login', 400, { body: invalid });
    }

    for (const badCreds of [
      { email: 'unknown@example.test', password: password12 },
      { email: 'alice@example.test', password: 'wrong-password' },
      { email: 'catalog-admin@example.test', password: 'anything-at-all' },
    ]) {
      const { headers } = await request('POST', '/auth/login', 401, { body: badCreds });
      assert.match(headers.get('www-authenticate') ?? '', /^Bearer\b/);
      assert.equal(headers.get('access-control-expose-headers'), 'WWW-Authenticate');
    }

    const { json } = await request('POST', '/auth/login', 200, {
      body: { email: 'ALICE@example.test', password: password12 },
    });
    assert.match(json.accessToken, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(json.tokenType, 'Bearer');
    assert.equal(json.expiresIn, 300);
    assert.equal(typeof json.refreshToken, 'string');
    assert.ok(json.refreshToken.length > 43);
    assert.notEqual(json.accessToken, json.refreshToken);
    aliceTokens = json;

    const { rows: [storedAccess] } = await pool.query(
      'SELECT octet_length(token_hash) AS len, account_id, expires_at FROM account_access_tokens WHERE token_hash = $1',
      [sha256(aliceTokens.accessToken)],
    );
    assert.equal(storedAccess.len, 32);
    assert.ok(storedAccess.expires_at > new Date());

    const { rows: [storedRefresh] } = await pool.query(
      'SELECT octet_length(token_hash) AS len, account_id, expires_at FROM account_refresh_tokens WHERE token_hash = $1',
      [sha256(aliceTokens.refreshToken)],
    );
    assert.equal(storedRefresh.len, 32);
    assert.equal(storedRefresh.account_id, storedAccess.account_id);
    assert.ok(storedRefresh.expires_at > storedAccess.expires_at);
  });

  await t.test('GET /api/v1/me and admin routes enforce bearer tokens and roles', async () => {
    const { json: meCustomer } = await request('GET', '/me', 200, { token: aliceTokens.accessToken });
    assert.equal(meCustomer.email, 'Alice@Example.test');
    assert.equal(meCustomer.name, 'Alice');
    assert.equal(meCustomer.role, 'customer');

    // Provisioned token-only admin still accesses /me and admin routes.
    const { json: meAdmin } = await request('GET', '/me', 200, { token: adminToken });
    assert.deepEqual(meAdmin, provisionedAdmin);
    await request('GET', '/subcategories', 200, { token: adminToken });
    await request('GET', '/products?view=all', 200, { token: adminToken });

    // Customer token gets 403 on admin routes.
    await request('GET', '/subcategories', 403, { token: aliceTokens.accessToken });
    await request('GET', '/products?view=all', 403, { token: aliceTokens.accessToken });
    await request('GET', `/inventory/${randomUUID()}`, 403, { token: aliceTokens.accessToken });

    // Missing header -> 401 with Bearer challenge.
    const missing = await request('GET', '/me', 401);
    assert.equal(missing.headers.get('www-authenticate'), 'Bearer realm="catalog"');

    // Expired token -> 401 with invalid_token challenge.
    const expiredAccess = randomBytes(32).toString('base64url');
    await pool.query(
      "INSERT INTO account_access_tokens (token_hash, account_id, expires_at) VALUES ($1, $2, now() - interval '1 minute')",
      [sha256(expiredAccess), meCustomer.id],
    );

    for (const badToken of ['malformed', randomBytes(32).toString('base64url'), expiredAccess, aliceTokens.refreshToken]) {
      const res = await request('GET', '/me', 401, { token: badToken });
      assert.equal(res.headers.get('www-authenticate'), 'Bearer realm="catalog", error="invalid_token"');
      await request('GET', '/subcategories', 401, { token: badToken });
    }
  });

  await t.test('POST /api/v1/auth/refresh rotates tokens after expiry, blocks reuse, and limits concurrent calls', async () => {
    for (const invalid of [{}, [], { refreshToken: '' }, { refreshToken: 'abc', extra: true }]) {
      await request('POST', '/auth/refresh', 400, { body: invalid });
    }

    // Access tokens are rejected at /auth/refresh.
    await request('POST', '/auth/refresh', 401, { body: { refreshToken: aliceTokens.accessToken } });

    // Expire Alice's access token in PostgreSQL and verify refresh still succeeds.
    await pool.query(
      "UPDATE account_access_tokens SET expires_at = now() - interval '1 second' WHERE token_hash = $1",
      [sha256(aliceTokens.accessToken)],
    );
    await request('GET', '/me', 401, { token: aliceTokens.accessToken });

    const { json: rotated1 } = await request('POST', '/auth/refresh', 200, {
      body: { refreshToken: aliceTokens.refreshToken },
    });
    assert.match(rotated1.accessToken, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(rotated1.tokenType, 'Bearer');
    assert.equal(rotated1.expiresIn, 300);
    assert.notEqual(rotated1.accessToken, aliceTokens.accessToken);
    assert.notEqual(rotated1.refreshToken, aliceTokens.refreshToken);

    // New access token works, and new refresh token is rejected by bearer guards.
    assert.equal((await request('GET', '/me', 200, { token: rotated1.accessToken })).json.email, 'Alice@Example.test');
    await request('GET', '/me', 401, { token: rotated1.refreshToken });

    // Reusing an already-rotated refresh token fails (401) and revokes the whole family.
    await request('POST', '/auth/refresh', 401, { body: { refreshToken: aliceTokens.refreshToken } });
    await request('POST', '/auth/refresh', 401, { body: { refreshToken: rotated1.refreshToken } });

    // Unknown, expired, and manually revoked refresh tokens return 401.
    await request('POST', '/auth/refresh', 401, { body: { refreshToken: randomBytes(48).toString('base64url') } });

    const { json: freshLogin } = await request('POST', '/auth/login', 200, {
      body: { email: 'alice@example.test', password: password12 },
    });

    // Concurrent use of one refresh token yields at most one 200.
    const concurrentResponses = await Promise.all([
      fetch(`${root}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: freshLogin.refreshToken }),
      }),
      fetch(`${root}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: freshLogin.refreshToken }),
      }),
    ]);
    const concurrentStatuses = concurrentResponses.map(r => r.status).sort((a, b) => a - b);
    assert.deepEqual(concurrentStatuses, [200, 401]);

    // Disabling an account blocks login, existing access tokens, and refresh tokens.
    const { json: beforeDisable } = await request('POST', '/auth/login', 200, {
      body: { email: 'alice@example.test', password: password12 },
    });
    await pool.query("UPDATE accounts SET disabled_at = now() WHERE lower(email) = lower('alice@example.test')");
    await request('POST', '/auth/login', 401, { body: { email: 'alice@example.test', password: password12 } });
    await request('GET', '/me', 401, { token: beforeDisable.accessToken });
    await request('POST', '/auth/refresh', 401, { body: { refreshToken: beforeDisable.refreshToken } });
  });
});

async function withEnvOverrides(t, overrides) {
  const previous = {};
  for (const [key, value] of Object.entries(overrides)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}

test('auth routes enforce per-endpoint rate limits, proxy trust, Retry-After, no-store headers, and auth body limits', async t => {
  const database = await createTestDatabase(t);
  await database.migrate('up');
  await database.seedCatalog();
  const { pool } = database;

  const adminToken = randomBytes(32).toString('base64url');
  const { rows: [provisionedAdmin] } = await pool.query(
    `INSERT INTO accounts (email, name, password_hash, role)
     VALUES ('rate-admin@example.test', 'Rate Admin', 'disabled:catalog-token-only', 'admin')
     RETURNING id`,
  );
  await pool.query(
    "INSERT INTO account_access_tokens (token_hash, account_id, expires_at) VALUES ($1, $2, now() + interval '1 hour')",
    [sha256(adminToken), provisionedAdmin.id],
  );

  const origin = 'https://shop.example.test';
  const { createApp } = require('../dist/create-app');

  await t.test('untrusted proxy ignores X-Forwarded-For and enforces 429 + Retry-After per endpoint', async subT => {
    await withEnvOverrides(subT, {
      DATABASE_URL: database.url,
      CORS_ORIGINS: origin,
      TRUST_PROXY: 'false',
      AUTH_REGISTER_RATE_LIMIT_MAX: '2',
      AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS: '30',
      AUTH_LOGIN_RATE_LIMIT_MAX: '2',
      AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS: '30',
      AUTH_REFRESH_RATE_LIMIT_MAX: '3',
      AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS: '30',
    });

    const app = await createApp();
    subT.after(() => app.close());
    await app.listen(0, '127.0.0.1');
    const root = `${await app.getUrl()}/api/v1`;

    const postAuth = (path, body, extraHeaders = {}) =>
      fetch(`${root}${path}`, {
        method: 'POST',
        headers: { Origin: origin, 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(body),
      });

    // Register allows 2, blocks 3rd even with spoofed X-Forwarded-For.
    const r1 = await postAuth('/auth/register', {});
    assert.equal(r1.status, 400);
    assert.equal(r1.headers.get('cache-control'), 'no-store');
    const r2 = await postAuth('/auth/register', {});
    assert.equal(r2.status, 400);
    const r3 = await postAuth('/auth/register', {}, { 'X-Forwarded-For': '203.0.113.50' });
    assert.equal(r3.status, 429);
    assert.match(r3.headers.get('retry-after') ?? '', /^[1-9][0-9]*$/);
    assert.match(r3.headers.get('access-control-expose-headers') ?? '', /\bRetry-After\b/);
    assert.equal(r3.headers.get('cache-control'), 'no-store');

    // Login bucket is independent and also rejects spoofing when TRUST_PROXY=false.
    assert.equal((await postAuth('/auth/login', {})).status, 400);
    assert.equal((await postAuth('/auth/login', {})).status, 400);
    const l3 = await postAuth('/auth/login', {}, { 'X-Forwarded-For': '203.0.113.51' });
    assert.equal(l3.status, 429);
    assert.match(l3.headers.get('retry-after') ?? '', /^[1-9][0-9]*$/);

    // Refresh bucket allows 3 and rejects 4th.
    assert.equal((await postAuth('/auth/refresh', {})).status, 400);
    assert.equal((await postAuth('/auth/refresh', {})).status, 400);
    assert.equal((await postAuth('/auth/refresh', {})).status, 400);
    const rf4 = await postAuth('/auth/refresh', {});
    assert.equal(rf4.status, 429);
    assert.match(rf4.headers.get('retry-after') ?? '', /^[1-9][0-9]*$/);
  });

  await t.test('explicit CIDR proxy trust isolates canonicalized clients and keeps 413 browser-readable', async subT => {
    await withEnvOverrides(subT, {
      DATABASE_URL: database.url,
      CORS_ORIGINS: origin,
      CHECKOUT_CURRENCY: 'USD',
      TRUST_PROXY: '127.0.0.1/8',
      AUTH_LOGIN_RATE_LIMIT_MAX: '2',
      AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS: '30',
      AUTH_REGISTER_RATE_LIMIT_MAX: '10',
      AUTH_REFRESH_RATE_LIMIT_MAX: '10',
      AUTH_BODY_LIMIT_BYTES: '512',
    });

    const app = await createApp();
    subT.after(() => app.close());
    await app.listen(0, '127.0.0.1');
    const root = `${await app.getUrl()}/api/v1`;

    const postWithForwarded = (path, body, forwardedFor) =>
      fetch(`${root}${path}`, {
        method: 'POST',
        headers: {
          Origin: origin,
          'Content-Type': 'application/json',
          'X-Forwarded-For': forwardedFor,
        },
        body: JSON.stringify(body),
      });

    // Client A exhausts its 2-request bucket; adding an untrusted left-hand IP does not bypass explicit peer CIDR trust.
    assert.equal((await postWithForwarded('/auth/login', {}, '203.0.113.10')).status, 400);
    assert.equal((await postWithForwarded('/auth/login', {}, '203.0.113.10')).status, 400);
    assert.equal((await postWithForwarded('/auth/login', {}, '198.51.100.99, 203.0.113.10')).status, 429);

    // Distinct client B behind the same proxy still has its own bucket.
    assert.equal((await postWithForwarded('/auth/login', {}, '203.0.113.11')).status, 400);

    // Equivalent IPv6 spellings canonicalize to the same client key.
    assert.equal((await postWithForwarded('/auth/login', {}, '2001:0DB8:0000:0000:0000:0000:0000:0001')).status, 400);
    assert.equal((await postWithForwarded('/auth/login', {}, '2001:db8::1')).status, 400);
    assert.equal((await postWithForwarded('/auth/login', {}, '2001:0db8::0:1')).status, 429);

    // Auth endpoints reject bodies > AUTH_BODY_LIMIT_BYTES (512 B) with 413 and CORS headers readable by browsers.
    const oversizedAuth = { email: 'big@example.test', name: 'x'.repeat(600), password: 'twelve-chars' };
    for (const path of ['/auth/register', '/auth/login', '/auth/refresh']) {
      const res = await postWithForwarded(path, oversizedAuth, '203.0.113.20');
      assert.equal(res.status, 413, `${path} should reject oversized auth JSON with 413`);
      assert.equal(res.headers.get('access-control-allow-origin'), origin);
      assert.equal(res.headers.get('cache-control'), 'no-store');
    }

    // Non-auth endpoints still allow larger JSON bodies up to the global 100kb limit.
    const [{ id: subcategoryId }] = (await (await fetch(`${root}/categories/catalog-test/subcategories`)).json());
    const catalogRes = await fetch(`${root}/products`, {
      method: 'POST',
      headers: {
        Origin: origin,
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        subcategoryId,
        slug: `large-desc-${randomUUID().slice(0, 8)}`,
        sku: `SKU-${randomUUID().slice(0, 8)}`,
        name: 'Large Description Product',
        description: 'd'.repeat(900),
        price: { amount: 1500, currency: 'USD' },
        imageUrls: ['https://example.test/item.png'],
      }),
    });
    assert.equal(catalogRes.status, 201);
  });
});
