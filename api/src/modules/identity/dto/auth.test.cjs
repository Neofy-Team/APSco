const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ValidationPipe } = require('@nestjs/common');
const { Credentials, RefreshTokenRequest, RegisterCustomer } = require('../../../../dist/modules/identity/dto/auth');

const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const validate = (metatype, body) => pipe.transform(body, { type: 'body', metatype });

test('RegisterCustomer accepts 12 and 128 char passwords and rejects invalid or role-injected inputs', async () => {
  const minPassword = 'a'.repeat(12);
  const maxPassword = 'b'.repeat(128);

  const validMin = await validate(RegisterCustomer, {
    email: 'Alice@Example.test',
    name: 'Alice',
    password: minPassword,
  });
  assert.equal(validMin.password, minPassword);

  const validMax = await validate(RegisterCustomer, {
    email: 'bob@example.test',
    name: 'Bob',
    password: maxPassword,
  });
  assert.equal(validMax.password, maxPassword);

  for (const body of [
    {},
    [],
    null,
    { email: 'alice@example.test', name: 'Alice', password: 'a'.repeat(11) },
    { email: 'alice@example.test', name: 'Alice', password: 'a'.repeat(129) },
    { email: 'not-an-email', name: 'Alice', password: minPassword },
    { email: `${'a'.repeat(245)}@test.org`, name: 'Alice', password: minPassword },
    { email: 'alice@example.test', name: '', password: minPassword },
    { email: 'alice@example.test', name: '   ', password: minPassword },
    { email: 'alice@example.test', name: 'a'.repeat(121), password: minPassword },
    { email: 'alice@example.test', name: 'Alice', password: 123456789012 },
    { email: 'alice@example.test', name: 'Alice', password: minPassword, role: 'admin' },
    { email: 'alice@example.test', name: 'Alice', password: minPassword, role: 'customer' },
  ]) {
    await assert.rejects(validate(RegisterCustomer, body), { status: 400 }, JSON.stringify(body));
  }
});

test('Credentials and RefreshTokenRequest validate inputs strictly', async () => {
  const creds = await validate(Credentials, { email: 'alice@example.test', password: 'x' });
  assert.equal(creds.email, 'alice@example.test');

  for (const body of [
    {},
    null,
    { email: 'invalid', password: 'secret' },
    { email: 'alice@example.test', password: '' },
    { email: 'alice@example.test', password: 'a'.repeat(129) },
    { email: 'alice@example.test', password: 'secret', extra: true },
  ]) {
    await assert.rejects(validate(Credentials, body), { status: 400 }, JSON.stringify(body));
  }

  const refresh = await validate(RefreshTokenRequest, { refreshToken: 'token-value' });
  assert.equal(refresh.refreshToken, 'token-value');

  for (const body of [
    {},
    null,
    { refreshToken: '' },
    { refreshToken: 123 },
    { refreshToken: 'a'.repeat(257) },
    { refreshToken: 'token-value', extra: true },
  ]) {
    await assert.rejects(validate(RefreshTokenRequest, body), { status: 400 }, JSON.stringify(body));
  }
});
