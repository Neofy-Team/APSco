const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Reflector } = require('@nestjs/core');
const {
  AuthRateLimitGuard,
  AuthRateLimitService,
  extractClientIp,
} = require('../../../dist/modules/identity/auth-rate-limit');

test('extractClientIp relies on resolved request.ip and normalizes IPv4-mapped IPv6', () => {
  assert.equal(
    extractClientIp({
      ip: '::ffff:198.51.100.4',
      headers: { 'x-forwarded-for': '203.0.113.99' },
      socket: { remoteAddress: '127.0.0.1' },
    }),
    '198.51.100.4',
  );
  assert.equal(extractClientIp({ socket: { remoteAddress: '::ffff:127.0.0.1' } }), '127.0.0.1');
  assert.equal(extractClientIp({}), 'unknown');
});

test('AuthRateLimitService enforces per-bucket fixed windows, resets on expiry, and bounds stored entries', () => {
  let currentTime = 10_000;
  const service = new AuthRateLimitService({
    policies: {
      register: { max: 2, windowMs: 30_000 },
      login: { max: 1, windowMs: 15_000 },
      refresh: { max: 3, windowMs: 60_000 },
    },
    maxEntries: 3,
    now: () => currentTime,
  });

  assert.deepEqual(service.consume('register', '198.51.100.1'), {
    allowed: true,
    limit: 2,
    remaining: 1,
    retryAfterSeconds: 30,
  });
  currentTime += 5_100;
  assert.deepEqual(service.consume('register', '198.51.100.1'), {
    allowed: true,
    limit: 2,
    remaining: 0,
    retryAfterSeconds: 25,
  });
  assert.deepEqual(service.consume('register', '198.51.100.1'), {
    allowed: false,
    limit: 2,
    remaining: 0,
    retryAfterSeconds: 25,
  });

  // Independent bucket on the same IP remains unaffected.
  assert.equal(service.consume('login', '198.51.100.1').allowed, true);
  assert.equal(service.consume('login', '198.51.100.1').allowed, false);

  // Window expiration resets the bucket.
  currentTime += 25_000;
  assert.equal(service.consume('register', '198.51.100.1').allowed, true);

  // Store size stays bounded at maxEntries under distinct-IP floods.
  for (let i = 0; i < 10; i += 1) {
    service.consume('refresh', `203.0.113.${i}`);
    assert.ok(service.size() <= 3);
  }
});

test('AuthRateLimitGuard sets Retry-After and throws 429 when limit is exceeded', () => {
  const service = new AuthRateLimitService({
    policies: { login: { max: 1, windowMs: 12_500 } },
    now: () => 1_000,
  });
  const guard = new AuthRateLimitGuard(service, new Reflector());
  const handler = () => {};
  Reflect.defineMetadata('authRateLimitBucket', 'login', handler);

  const headers = {};
  const context = {
    getHandler: () => handler,
    getClass: () => class DummyController {},
    switchToHttp: () => ({
      getRequest: () => ({ ip: '192.0.2.10' }),
      getResponse: () => ({ setHeader: (name, value) => { headers[name] = value; } }),
    }),
  };

  assert.equal(guard.canActivate(context), true);
  assert.throws(
    () => guard.canActivate(context),
    error => error.getStatus() === 429 && error.getResponse().statusCode === 429,
  );
  assert.equal(headers['Retry-After'], '13');
});
