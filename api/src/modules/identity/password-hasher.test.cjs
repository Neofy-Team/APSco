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

test('PasswordHasher bounds concurrent Argon2 operations and rejects queue overflow with 503', async () => {
  const hasher = new PasswordHasher({ maxConcurrency: 1, maxQueue: 1 });
  const hash = await hasher.hash('twelve-chars');

  const results = await Promise.allSettled([
    hasher.verify(hash, 'twelve-chars'),
    hasher.verify(hash, 'wrong-chars'),
    hasher.verify(hash, 'twelve-chars'),
    hasher.verifyDummy('twelve-chars'),
  ]);

  const fulfilled = results.filter(result => result.status === 'fulfilled');
  const rejected = results.filter(result => result.status === 'rejected');

  assert.equal(fulfilled.length, 2);
  assert.equal(fulfilled[0].value, true);
  assert.equal(fulfilled[1].value, false);
  assert.equal(rejected.length, 2);
  for (const failure of rejected) {
    assert.equal(failure.reason.getStatus(), 503);
  }
});
