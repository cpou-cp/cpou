import assert from 'node:assert/strict';
import test from 'node:test';
import { authenticateUser, registerUser, registrationSchema, usernameKey, type StoredUser, type UserRepository } from '../src/application/accounts.ts';

function repository(): UserRepository {
  const users = new Map<string, StoredUser>();
  return {
    async create(user) {
      const key = usernameKey(user.username);
      if (users.has(key)) throw new Error('duplicate');
      users.set(key, user);
    },
    async findByUsername(key) { return users.get(key) ?? null; },
  };
}

test('registration requires only username, password, and Codeforces handle', () => {
  assert.equal(registrationSchema.safeParse({ username: 'coder', password: 'long_password_123', codeforcesHandle: 'tourist' }).success, true);
  assert.equal(registrationSchema.safeParse({ username: 'coder', password: 'short', codeforcesHandle: 'tourist' }).success, false);
  assert.equal(registrationSchema.safeParse({ username: 'coder', password: 'long_password_123' }).success, false);
});

test('registration hashes password and sign-in works case-insensitively', async () => {
  const users = repository();
  const result = await registerUser(users, { username: 'Coder', password: 'long_password_123', codeforcesHandle: 'tourist' });
  assert.deepEqual(Object.keys(result).sort(), ['codeforcesHandle', 'id', 'username']);
  const stored = await users.findByUsername('coder');
  assert.ok(stored);
  assert.ok(!stored.passwordHash.includes('long_password_123'));
  assert.equal((await authenticateUser(users, 'coder', 'long_password_123'))?.id, result.id);
  assert.equal(await authenticateUser(users, 'coder', 'wrong_password'), null);
});
