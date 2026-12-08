import { UsernameTakenError, usernameKey, type StoredUser, type UserRepository } from '../application/accounts';
import { database } from './database';

export const users: UserRepository = {
  async create(user) {
    const db = await database();
    try {
      await db.query('INSERT INTO users (id, username, username_key, password_hash, codeforces_handle) VALUES ($1, $2, $3, $4, $5)',
        [user.id, user.username, usernameKey(user.username), user.passwordHash, user.codeforcesHandle]);
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
        throw new UsernameTakenError('Username already exists');
      }
      throw error;
    }
  },
  async findByUsername(key) {
    const db = await database();
    const rows = await db.query<{
      id: string; username: string; password_hash: string; codeforces_handle: string;
    }>('SELECT id, username, password_hash, codeforces_handle FROM users WHERE username_key = $1', [key]);
    const row = rows[0];
    if (!row) return null;
    return { id: row.id, username: row.username, passwordHash: row.password_hash, codeforcesHandle: row.codeforces_handle } satisfies StoredUser;
  },
};
