import { readFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { Pool, type QueryResultRow } from 'pg';
import { postgresConnectionString } from './postgres-url.ts';

export interface SqlDatabase {
  query<T extends object>(statement: string, params?: unknown[]): Promise<T[]>;
}

const globalDb = globalThis as typeof globalThis & { pouforcesSqlDb?: Promise<SqlDatabase> };

async function openDatabase(): Promise<SqlDatabase> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const pool = new Pool({
      connectionString: postgresConnectionString(url),
      max: 2,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 30_000,
    });
    pool.on('error', () => console.error('PostgreSQL pool error'));
    return {
      async query<T extends object>(statement: string, params: unknown[] = []): Promise<T[]> {
        const result = await pool.query<T & QueryResultRow>(statement, params);
        return result.rows;
      },
    };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is required in production');
  }

  const directory = join(process.cwd(), 'data', 'pglite');
  await mkdir(join(process.cwd(), 'data'), { recursive: true });
  const db = new PGlite(directory);
  await db.exec(await readFile(join(process.cwd(), 'db', 'migrations', '001_auth.sql'), 'utf8'));
  return {
    async query<T extends object>(statement: string, params: unknown[] = []): Promise<T[]> {
      const result = await db.query<T>(statement, params);
      return result.rows;
    },
  };
}

export function database(): Promise<SqlDatabase> {
  globalDb.pouforcesSqlDb ??= openDatabase().catch((error: unknown) => {
    delete globalDb.pouforcesSqlDb;
    throw error;
  });
  return globalDb.pouforcesSqlDb;
}
