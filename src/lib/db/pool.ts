import { Pool } from "pg";

/*
 * One pool per server process. In development, Next.js re-evaluates modules
 * on every change, so the pool is kept on `globalThis` to avoid opening a new
 * set of connections each time.
 */

const globalForDb = globalThis as unknown as { cinematchPool?: Pool };

export function getPool(connectionString: string): Pool {
  globalForDb.cinematchPool ??= new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000,
  });
  return globalForDb.cinematchPool;
}
