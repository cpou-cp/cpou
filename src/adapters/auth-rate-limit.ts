import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { database, type SqlDatabase } from './database.ts';

export type LimitResult = Readonly<{ allowed: boolean; retryAfterSeconds: number }>;

export function clientAddress(request: Request): string {
  // Vercel replaces this header. Outside Vercel it may be attacker-controlled.
  if (!process.env.VERCEL) return 'unknown';
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '';
  return isIP(address) ? address : 'unknown';
}

function bucketHash(kind: string, value: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error('AUTH_SECRET must be configured');
  return createHmac('sha256', secret).update(`${kind}:${value}`).digest('hex');
}

export async function consumeLimit(
  db: SqlDatabase,
  bucket: string,
  maxAttempts: number,
  windowMs: number,
  nowMs: number = Date.now(),
): Promise<LimitResult> {
  const rows = await db.query<{ attempts: number; window_start_ms: string | number }>(
    `INSERT INTO auth_rate_limits (bucket_hash, window_start_ms, attempts) VALUES ($1, $2, 1)
     ON CONFLICT (bucket_hash) DO UPDATE SET
       window_start_ms = CASE WHEN auth_rate_limits.window_start_ms <= $2 - $3 THEN $2 ELSE auth_rate_limits.window_start_ms END,
       attempts = CASE WHEN auth_rate_limits.window_start_ms <= $2 - $3 THEN 1 ELSE auth_rate_limits.attempts + 1 END
     RETURNING window_start_ms, attempts`,
    [bucket, nowMs, windowMs],
  );
  const row = rows[0];
  if (!row) throw new Error('Rate limiter did not return a row');
  return {
    allowed: row.attempts <= maxAttempts,
    retryAfterSeconds: Math.max(1, Math.ceil((Number(row.window_start_ms) + windowMs - nowMs) / 1000)),
  };
}

export async function registrationLimit(request: Request): Promise<LimitResult> {
  return consumeLimit(await database(), bucketHash('register-ip', clientAddress(request)), 5, 60 * 60_000);
}

export async function signInLimit(request: Request, username: string): Promise<LimitResult> {
  const db = await database();
  const ip = await consumeLimit(db, bucketHash('signin-ip', clientAddress(request)), 20, 15 * 60_000);
  if (!ip.allowed) return ip;
  if (!username || username.length > 32) return ip;
  return consumeLimit(db, bucketHash('signin-user', username.trim().toLowerCase()), 10, 15 * 60_000);
}
