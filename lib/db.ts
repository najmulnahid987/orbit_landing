import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type DbClient = NeonQueryFunction<false, false>;

let cachedClient: DbClient | null = null;

/**
 * Returns a cached Neon serverless SQL client using `process.env.DATABASE_URL`.
 * Initialized lazily so Next.js builds do not fail if env vars are absent at build time.
 */
export function getDb(): DbClient {
  if (cachedClient) {
    return cachedClient;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not configured.');
  }

  cachedClient = neon(connectionString);
  return cachedClient;
}

export interface DatabaseHealth {
  database: string;
  user: string;
  serverTime: string;
}

/**
 * Executes a lightweight read query to verify Neon database connectivity.
 */
export async function checkDatabaseConnection(): Promise<DatabaseHealth> {
  const sql = getDb();
  const rows = await sql`
    SELECT
      current_database() AS database,
      current_user AS "user",
      NOW() AS "serverTime"
  `;
  const row = rows[0] as { database: string; user: string; serverTime: Date | string } | undefined;

  if (!row) {
    throw new Error('Database health check returned no rows.');
  }

  return {
    database: row.database,
    user: row.user,
    serverTime: row.serverTime instanceof Date ? row.serverTime.toISOString() : String(row.serverTime),
  };
}
