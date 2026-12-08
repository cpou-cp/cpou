import assert from 'node:assert/strict';
import test from 'node:test';
import { postgresConnectionString } from '../src/adapters/postgres-url.ts';

test('Neon URLs require strict TLS hostname verification', () => {
  const url = new URL(postgresConnectionString('postgresql://u:p@example.neon.tech/db?sslmode=require'));
  assert.equal(url.searchParams.get('sslmode'), 'verify-full');
});

test('non-Neon PostgreSQL URLs retain their chosen TLS policy', () => {
  assert.equal(postgresConnectionString('postgresql://u:p@localhost/db'), 'postgresql://u:p@localhost/db');
});

test('rejects non-PostgreSQL URLs', () => {
  assert.throws(() => postgresConnectionString('https://example.neon.tech/db'));
});
