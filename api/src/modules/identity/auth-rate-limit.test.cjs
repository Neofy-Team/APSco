const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Reflector } = require('@nestjs/core');
const {
  AuthRateLimitGuard,
  AuthRateLimitService,
  canonicalizeIp,
  extractClientIp,
} = require('../../../dist/modules/identity/auth-rate-limit');

test('canonicalizeIp and extractClientIp normalize IPv4-mapped and equivalent IPv6 spellings', () => {
  assert.equal(
    extractClientIp({
      ip: '::ffff:198.51.100.4',
      headers: { 'x-forwarded-for': '203.0.113.99' },
      socket: { remoteAddress: '127.0.0.1' },
    }),
    '198.51.100.4',
  );
  assert.equal(canonicalizeIp('::FFFF:198.51.100.4'), '198.51.100.4');
  assert.equal(canonicalizeIp('::ffff:c633:6404'), '198.51.100.4');
  assert.equal(canonicalizeIp('0:0:0:0:0:ffff:198.51.100.4'), '198.51.100.4');
  assert.equal(canonicalizeIp('0000:0000:0000:0000:0000:ffff:c633:6404'), '198.51.100.4');
  assert.equal(canonicalizeIp('0000:0000:0000:0000:0000:0000:0000:0001'), '::1');
  assert.equal(canonicalizeIp('2001:0DB8:0000:0000:0000:0000:0000:0001'), '2001:db8::1');
  assert.equal(canonicalizeIp('2001:db8:0:0:1:0:0:1'), '2001:db8::1:0:0:1');
  assert.equal(extractClientIp({ socket: { remoteAddress: '::ffff:127.0.0.1' } }), '127.0.0.1');
  assert.equal(extractClientIp({}), 'unknown');
});

test('AuthRateLimitService preserves active windows at capacity and bounds expiry pruning', () => {
  let currentTime = 10_000;
  const service = new AuthRateLimitService({
    policies: {
      register: { max: 2, windowMs: 30_000 },
      login: { max: 1, windowMs: 15_000 },
      refresh: { max: 3, windowMs: 60_000 },
    },
    maxEntries: 3,
    maxExpiryScan: 2,
    now: () => currentTime,
  });

  // Fill register bucket with 3 active windows; exhaust ip1.
  assert.equal(service.consume('register', '198.51.100.1').allowed, true);
  assert.equal(service.consume('register', '198.51.100.1').allowed, true);
  assert.equal(service.consume('register', '198.51.100.1').allowed, false);
  currentTime += 5_100;
  assert.equal(service.consume('register', '198.51.100.2').allowed, true);
  assert.equal(service.consume('register', '198.51.100.3').allowed, true);
  assert.equal(service.size('register'), 3);

  // Unseen client fails closed at capacity while active windows remain intact.
  assert.deepEqual(service.consume('register', '198.51.100.4'), {
    allowed: false,
    limit: 2,
    remaining: 0,
    retryAfterSeconds: 25,
  });
  assert.equal(service.size('register'), 3);
  assert.equal(service.consume('register', '198.51.100.1').allowed, false);
  assert.deepEqual(service.consume('register', '198.51.100.2'), {
    allowed: true,
    limit: 2,
    remaining: 0,
    retryAfterSeconds: 30,
  });
  assert.equal(service.consume('register', '198.51.100.2').allowed, false);

  // Independent buckets stay isolated even when register is saturated.
  assert.equal(service.consume('login', '198.51.100.4').allowed, true);
  assert.equal(service.consume('login', '198.51.100.4').allowed, false);

  // Bounded expiry scan deletes at most maxExpiryScan (2) expired head entries per call even at capacity.
  currentTime += 60_000;
  for (let i = 1; i <= 3; i += 1) {
    assert.equal(service.consume('refresh', `203.0.113.${i}`).allowed, true);
  }
  assert.equal(service.size('refresh'), 3);
  currentTime += 60_000;
  assert.equal(service.consume('refresh', '203.0.113.4').allowed, true);
  // 3 expired entries at capacity: maxExpiryScan=2 removed 2, leaving 1 expired + 1 fresh = 2.
  assert.equal(service.size('refresh'), 2);
  assert.equal(service.consume('refresh', '203.0.113.5').allowed, true);
  // Remaining expired head removed on next call -> 2 fresh entries.
  assert.equal(service.size('refresh'), 2);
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
