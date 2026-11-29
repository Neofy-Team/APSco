const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateEnvironment } = require('../dist/config/environment');
const { HealthController } = require('../dist/modules/health/health.controller');

test('configuration rejects missing database, invalid port and wildcard origin', () => {
  assert.throws(() => validateEnvironment({}));
  assert.throws(() => validateEnvironment({ DATABASE_URL: 'postgresql://localhost/db', PORT: 0 }));
  assert.throws(() => validateEnvironment({ DATABASE_URL: 'postgresql://localhost/db', CORS_ORIGINS: '*' }));
  assert.equal(validateEnvironment({ DATABASE_URL: 'postgresql://localhost/db' }).PORT, 3001);
});
test('readiness checks the database and maps failure to 503', async () => {
  const healthy = new HealthController({ query: async sql => assert.equal(sql, 'SELECT 1') });
  assert.deepEqual(await healthy.ready(), { status: 'ok' });
  const failed = new HealthController({ query: async () => { throw new Error('private connection details'); } });
  await assert.rejects(failed.ready(), error => error.getStatus() === 503 && !error.message.includes('private'));
});

test('configuration parses allowed origins and rejects invalid environment values', () => {
  const databaseUrl = 'postgresql://localhost/db';
  const environment = validateEnvironment({
    DATABASE_URL: databaseUrl,
    PORT: '4300',
    NODE_ENV: 'test',
    CORS_ORIGINS: 'http://localhost:3000, https://example.test',
  });
  assert.equal(environment.DATABASE_URL, databaseUrl);
  assert.equal(environment.PORT, 4300);
  assert.equal(environment.NODE_ENV, 'test');
  assert.deepEqual(environment.CORS_ORIGINS, ['http://localhost:3000', 'https://example.test']);
  assert.throws(() => validateEnvironment({ DATABASE_URL: 'mysql://localhost/db' }), /PostgreSQL URL/);
  assert.throws(() => validateEnvironment({ DATABASE_URL: databaseUrl, NODE_ENV: 'invalid' }), /NODE_ENV/);
  assert.throws(() => validateEnvironment({
    DATABASE_URL: databaseUrl, CORS_ORIGINS: 'https://example.test/path',
  }), /exact HTTP origins/);
  assert.equal(validateEnvironment({
    DATABASE_URL: 'postgresql://localhost/db', CHECKOUT_CURRENCY: 'USD',
  }).CHECKOUT_CURRENCY, 'USD');
  assert.throws(() => validateEnvironment({
    DATABASE_URL: 'postgresql://localhost/db', CHECKOUT_CURRENCY: 'usd',
  }), /Invalid CHECKOUT_CURRENCY/);
  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl }).ACCESS_TOKEN_TTL_SECONDS, 900);
  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl }).REFRESH_TOKEN_TTL_SECONDS, 2_592_000);
  assert.equal(validateEnvironment({
    DATABASE_URL: databaseUrl, ACCESS_TOKEN_TTL_SECONDS: '300', REFRESH_TOKEN_TTL_SECONDS: '3600',
  }).ACCESS_TOKEN_TTL_SECONDS, 300);
  assert.throws(() => validateEnvironment({
    DATABASE_URL: databaseUrl, ACCESS_TOKEN_TTL_SECONDS: '0',
  }), /Invalid ACCESS_TOKEN_TTL_SECONDS/);
  assert.throws(() => validateEnvironment({
    DATABASE_URL: databaseUrl, REFRESH_TOKEN_TTL_SECONDS: '31536001',
  }), /Invalid REFRESH_TOKEN_TTL_SECONDS/);

  const defaults = validateEnvironment({ DATABASE_URL: databaseUrl });
  assert.equal(defaults.HOST, '127.0.0.1');
  assert.equal(defaults.TRUST_PROXY, false);
  assert.equal(defaults.AUTH_REGISTER_RATE_LIMIT_MAX, 10);
  assert.equal(defaults.AUTH_REGISTER_RATE_LIMIT_WINDOW_SECONDS, 60);
  assert.equal(defaults.AUTH_LOGIN_RATE_LIMIT_MAX, 10);
  assert.equal(defaults.AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS, 60);
  assert.equal(defaults.AUTH_REFRESH_RATE_LIMIT_MAX, 30);
  assert.equal(defaults.AUTH_REFRESH_RATE_LIMIT_WINDOW_SECONDS, 60);
  assert.equal(defaults.AUTH_BODY_LIMIT_BYTES, 4096);
  assert.equal(defaults.ARGON2_MAX_CONCURRENCY, 4);
  assert.equal(defaults.ARGON2_MAX_QUEUE, 32);

  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl, HOST: '::1' }).HOST, '::1');
  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl, HOST: '0.0.0.0' }).HOST, '0.0.0.0');
  for (const badHost of ['localhost', 'example.test', '127.0.0.1:3001']) {
    assert.throws(() => validateEnvironment({ DATABASE_URL: databaseUrl, HOST: badHost }), /Invalid HOST/);
  }

  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl, TRUST_PROXY: 'loopback' }).TRUST_PROXY, 'loopback');
  assert.equal(validateEnvironment({ DATABASE_URL: databaseUrl, TRUST_PROXY: '::1/128' }).TRUST_PROXY, '::1/128');
  assert.deepEqual(
    validateEnvironment({ DATABASE_URL: databaseUrl, TRUST_PROXY: '127.0.0.1, 10.0.0.0/8' }).TRUST_PROXY,
    ['127.0.0.1', '10.0.0.0/8'],
  );
  for (const badProxy of [
    true,
    'true',
    '0',
    '1',
    '11',
    '-1',
    'linklocal',
    'uniquelocal',
    'invalid-preset',
    '0.0.0.0/0',
    '127.0.0.1/0',
    '::/0',
    '127.0.0.1/08',
    '127.0.0.1/33',
  ]) {
    assert.throws(() => validateEnvironment({ DATABASE_URL: databaseUrl, TRUST_PROXY: badProxy }), /Invalid TRUST_PROXY/);
  }
  for (const [key, badValue] of [
    ['AUTH_REGISTER_RATE_LIMIT_MAX', '0'],
    ['AUTH_LOGIN_RATE_LIMIT_WINDOW_SECONDS', '86401'],
    ['AUTH_REFRESH_RATE_LIMIT_MAX', 'abc'],
    ['AUTH_BODY_LIMIT_BYTES', '255'],
    ['ARGON2_MAX_CONCURRENCY', '0'],
    ['ARGON2_MAX_QUEUE', '-1'],
  ]) {
    assert.throws(() => validateEnvironment({ DATABASE_URL: databaseUrl, [key]: badValue }), new RegExp(`Invalid ${key}`));
  }
});

test('liveness does not query PostgreSQL', () => {
  const health = new HealthController({ query: () => assert.fail('Liveness queried PostgreSQL') });
  assert.deepEqual(health.live(), { status: 'ok' });
});
