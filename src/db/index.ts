import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

function normalizeHostedPgUrl(rawUrl: string): { connectionString: string; isLocal: boolean } {
  const isLocal = rawUrl.includes('localhost') || rawUrl.includes('127.0.0.1');
  if (isLocal) {
    return { connectionString: rawUrl, isLocal: true };
  }
  try {
    const parsed = new URL(rawUrl);
    // Avoid node-postgres strict sslmode conflict on Supabase/Neon/Vercel poolers when ssl.rejectUnauthorized is false
    if (parsed.searchParams.has('sslmode')) {
      parsed.searchParams.delete('sslmode');
    }
    if (parsed.searchParams.has('pgbouncer')) {
      parsed.searchParams.delete('pgbouncer');
    }
    return { connectionString: parsed.toString(), isLocal: false };
  } catch {
    return { connectionString: rawUrl, isLocal: false };
  }
}

export const createPool = () => {
  if (!global._postgresPool) {
    const rawConnectionString =
      process.env.SUPABASE_DB_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL;

    if (!process.env.SQL_HOST && rawConnectionString) {
      const { connectionString, isLocal } = normalizeHostedPgUrl(rawConnectionString);
      global._postgresPool = new Pool({
        connectionString,
        ssl: isLocal ? false : { rejectUnauthorized: false },
        max: 10,
        connectionTimeoutMillis: 15000,
      });
    } else {
      global._postgresPool = new Pool({
        host: process.env.SQL_HOST,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        max: 10,
        connectionTimeoutMillis: 15000,
      });
    }

    global._postgresPool.on('error', (err) => {
      if (err.message && err.message.includes('Connection terminated unexpectedly')) {
        return;
      }
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();

export const db = drizzle(pool, { schema });
