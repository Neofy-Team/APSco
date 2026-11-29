const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { DatabaseError } = require('pg');
const { IdentityService } = require('../../../dist/modules/identity/identity.service');
const { BearerUnauthorizedException } = require('../../../dist/modules/identity/bearer-challenge.filter');

function configMock(values = {}) {
  return { get: key => values[key] };
}

test('IdentityService registers customers and maps unique email conflicts to 409', async () => {
  const account = { id: 'acc-1', email: 'Alice@Example.test', name: 'Alice', role: 'customer' };
  const service = new IdentityService(
    {
      createCustomerAccount: async ({ email, name, passwordHash }) => {
        assert.equal(email, 'Alice@Example.test');
        assert.equal(name, 'Alice');
        assert.equal(passwordHash, '$argon2id$hashed');
        return account;
      },
    },
    { hash: async () => '$argon2id$hashed' },
    configMock(),
  );

  assert.deepEqual(
    await service.register({ email: 'Alice@Example.test', name: 'Alice', password: 'valid-password-123' }),
    account,
  );

  const duplicateError = new DatabaseError('duplicate key', 0, 'error');
  duplicateError.code = '23505';
  duplicateError.constraint = 'accounts_email_unique';
  const conflictService = new IdentityService(
    { createCustomerAccount: async () => { throw duplicateError; } },
    { hash: async () => '$argon2id$hashed' },
    configMock(),
  );
  await assert.rejects(
    conflictService.register({ email: 'alice@example.test', name: 'Alice', password: 'valid-password-123' }),
    { status: 409 },
  );
});

test('IdentityService login issues hashed access/refresh pair and rejects invalid or disabled accounts', async () => {
  let issued;
  let dummyCalls = 0;
  const service = new IdentityService(
    {
      findAccountForLogin: async email => {
        if (email === 'alice@example.test') {
          return {
            id: 'acc-1',
            email: 'Alice@Example.test',
            name: 'Alice',
            role: 'customer',
            passwordHash: '$argon2id$valid',
            disabledAt: null,
          };
        }
        if (email === 'disabled@example.test') {
          return {
            id: 'acc-2',
            email: 'disabled@example.test',
            name: 'Disabled',
            role: 'customer',
            passwordHash: '$argon2id$valid',
            disabledAt: new Date(),
          };
        }
        return undefined;
      },
      issueSessionTokens: async params => { issued = params; },
    },
    {
      verify: async (hash, password) => hash === '$argon2id$valid' && password === 'correct-password',
      verifyDummy: async () => { dummyCalls += 1; },
    },
    configMock({ ACCESS_TOKEN_TTL_SECONDS: 600, REFRESH_TOKEN_TTL_SECONDS: 7200 }),
  );

  const tokens = await service.login({ email: 'alice@example.test', password: 'correct-password' });
  assert.match(tokens.accessToken, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(tokens.tokenType, 'Bearer');
  assert.equal(tokens.expiresIn, 600);
  assert.ok(tokens.refreshToken.length > 43);
  assert.notEqual(tokens.accessToken, tokens.refreshToken);
  assert.deepEqual(issued.accessTokenHash, createHash('sha256').update(tokens.accessToken).digest());
  assert.deepEqual(issued.refreshTokenHash, createHash('sha256').update(tokens.refreshToken).digest());
  assert.equal(issued.accessTtlSeconds, 600);
  assert.equal(issued.refreshTtlSeconds, 7200);

  await assert.rejects(
    service.login({ email: 'missing@example.test', password: 'correct-password' }),
    error => error instanceof BearerUnauthorizedException && error.invalidToken === false,
  );
  assert.equal(dummyCalls, 1);

  await assert.rejects(
    service.login({ email: 'alice@example.test', password: 'wrong-password' }),
    error => error instanceof BearerUnauthorizedException && error.invalidToken === false,
  );

  await assert.rejects(
    service.login({ email: 'disabled@example.test', password: 'correct-password' }),
    error => error instanceof BearerUnauthorizedException && error.invalidToken === false,
  );
});

test('IdentityService refresh rotates tokens and rejects invalid rotations with 401', async () => {
  const service = new IdentityService(
    {
      rotateRefreshToken: async ({ currentRefreshHash }) => {
        const expected = createHash('sha256').update('valid-refresh').digest();
        if (currentRefreshHash.equals(expected)) {
          return { rotated: true, accountId: 'acc-1' };
        }
        return { rotated: false, reason: 'revoked' };
      },
    },
    {},
    configMock({ ACCESS_TOKEN_TTL_SECONDS: 900, REFRESH_TOKEN_TTL_SECONDS: 3600 }),
  );

  const rotated = await service.refresh({ refreshToken: 'valid-refresh' });
  assert.match(rotated.accessToken, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(rotated.tokenType, 'Bearer');
  assert.equal(rotated.expiresIn, 900);
  assert.notEqual(rotated.refreshToken, 'valid-refresh');

  await assert.rejects(
    service.refresh({ refreshToken: 'stale-refresh' }),
    error => error instanceof BearerUnauthorizedException && error.invalidToken === false,
  );
});
