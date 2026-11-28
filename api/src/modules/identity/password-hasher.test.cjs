const { test } = require('node:test');
const assert = require('node:assert/strict');
const { PasswordHasher } = require('../../../dist/modules/identity/password-hasher');

test('PasswordHasher uses salted Argon2id and rejects wrong or disabled hashes', async () => {
  const hasher = new PasswordHasher();
  const password = 'correct-horse-battery-staple';

  const firstHash = await hasher.hash(password);
  const secondHash = await hasher.hash(password);

  assert.match(firstHash, /^\$argon2id\$v=19\$m=65536,t=3,p=4\$/);
  assert.notEqual(firstHash, secondHash);
  assert.equal(await hasher.verify(firstHash, password), true);
  assert.equal(await hasher.verify(firstHash, 'wrong-password'), false);
  assert.equal(await hasher.verify('disabled:catalog-token-only', password), false);
  assert.equal(await hasher.verify('not-a-phc-string', password), false);
});
