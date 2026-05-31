import { Pool } from 'pg';

let pool: Pool;

export function getDb(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected DB error:', err);
    });
  }
  return pool;
}

export async function query<T extends object>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const db = getDb();
  const res = await db.query(text, params);
  return res.rows as T[];
}

export async function queryOne<T extends object>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
