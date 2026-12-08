import { randomUUID, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

const COST = 1 << 17;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: COST, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export const registrationSchema = z.object({
  username: z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(12).max(128),
  codeforcesHandle: z.string().trim().min(1).max(24).regex(/^[a-zA-Z0-9_.-]+$/),
});

export type Registration = z.infer<typeof registrationSchema>;

export type User = Readonly<{
  id: string;
  username: string;
  codeforcesHandle: string;
}>;

export type StoredUser = User & Readonly<{ passwordHash: string }>;

export interface UserRepository {
  create(user: StoredUser): Promise<void>;
  findByUsername(usernameKey: string): Promise<StoredUser | null>;
}

export class UsernameTakenError extends Error {}

export function usernameKey(username: string): string {
  return username.toLowerCase();
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt:${COST}:${salt.toString('base64url')}:${key.toString('base64url')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algorithm, costString, saltString, expectedString] = stored.split(':');
  if (algorithm !== 'scrypt' || costString !== String(COST) || !saltString || !expectedString) return false;
  const expected = Buffer.from(expectedString, 'base64url');
  if (expected.length !== 64) return false;
  const actual = await derive(password, Buffer.from(saltString, 'base64url'));
  return timingSafeEqual(actual, expected);
}

export async function registerUser(repository: UserRepository, input: unknown): Promise<User> {
  const data = registrationSchema.parse(input);
  const user: StoredUser = {
    id: randomUUID(),
    username: data.username,
    codeforcesHandle: data.codeforcesHandle,
    passwordHash: await hashPassword(data.password),
  };
  await repository.create(user);
  return { id: user.id, username: user.username, codeforcesHandle: user.codeforcesHandle };
}

export async function authenticateUser(repository: UserRepository, username: unknown, password: unknown): Promise<User | null> {
  if (typeof username !== 'string' || typeof password !== 'string' || username.length > 32 || password.length > 128) return null;
  const user = await repository.findByUsername(usernameKey(username.trim()));
  if (!user || !(await verifyPassword(password, user.passwordHash))) return null;
  return { id: user.id, username: user.username, codeforcesHandle: user.codeforcesHandle };
}
