import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { clientAddress, consumeLimit } from '../src/adapters/auth-rate-limit.ts';
import type { SqlDatabase } from '../src/adapters/database.ts';

test('shared SQL limiter enforces fixed windows and resets after expiry', async () => {
  const pg = new PGlite();
  try {
    await pg.exec(await readFile('db/migrations/001_auth.sql', 'utf8'));
    const db: SqlDatabase = {
      async query<T extends object>(statement: string, params: unknown[] = []): Promise<T[]> {
        return (await pg.query<T>(statement, params)).rows;
      },
    };
    assert.equal((await consumeLimit(db, 'bucket', 2, 1000, 1000)).allowed, true);
    assert.equal((await consumeLimit(db, 'bucket', 2, 1000, 1100)).allowed, true);
    const denied = await consumeLimit(db, 'bucket', 2, 1000, 1200);
    assert.equal(denied.allowed, false);
    assert.equal(denied.retryAfterSeconds, 1);
    assert.equal((await consumeLimit(db, 'bucket', 2, 1000, 2000)).allowed, true);
  } finally {
    await pg.close();
  }
});

test('client IP only trusts Vercel-overwritten forwarding header', () => {
  const old = process.env.VERCEL;
  const request = new Request('https://example.test', { headers: { 'x-forwarded-for': '203.0.113.4, 198.51.100.2' } });
  try {
    delete process.env.VERCEL;
    assert.equal(clientAddress(request), 'unknown');
    process.env.VERCEL = '1';
    assert.equal(clientAddress(request), '203.0.113.4');
    assert.equal(clientAddress(new Request('https://example.test', { headers: { 'x-forwarded-for': 'malformed' } })), 'unknown');
  } finally {
    if (old === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = old;
  }
});
