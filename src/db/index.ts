import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export function hostedPgConfig(rawUrl: string) {
  const parsed = new URL(rawUrl);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
  if (local) return { connectionString: rawUrl, ssl: false };

  // pg parses URL options after pool options. Keep client certificates and
  // enforce both hostname and CA validation in the URL itself.
  parsed.searchParams.delete('ssl');
  parsed.searchParams.delete('pgbouncer');
  parsed.searchParams.set('sslmode', 'verify-full');
  return { connectionString: parsed.toString() };
}

export const createPool = () => {
  if (!global._postgresPool) {
    const rawConnectionString =
      process.env.SUPABASE_DB_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL ||
      process.env.DATABASE_URL;

    if (!process.env.SQL_HOST && rawConnectionString) {
      global._postgresPool = new Pool({
        ...hostedPgConfig(rawConnectionString),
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
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();

export const db = drizzle(pool, { schema });
