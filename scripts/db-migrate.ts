/**
 * Creates or updates the database tables for accounts and libraries.
 * Safe to run many times: it only adds what is missing.
 *
 *   npm run db:migrate
 */
import { getMigrations } from "better-auth/db/migration";
import { readAuthConfig } from "../src/lib/auth/config";
import { getPool } from "../src/lib/db/pool";
import { createAuthOptions } from "../src/lib/auth/options";
import { LIBRARY_TABLE_SQL } from "../src/lib/library/repository";

async function main() {
  const config = readAuthConfig();
  if (!config) {
    console.error(
      "DATABASE_URL ve BETTER_AUTH_SECRET .env.local içinde tanımlı olmalı. Ayrıntılar: docs/AUTH_SETUP.md",
    );
    process.exit(1);
  }
  const pool = getPool(config.databaseUrl);
  try {
    const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(
      createAuthOptions(config, pool),
    );
    if (toBeCreated.length || toBeAdded.length) {
      const tables = [...toBeCreated, ...toBeAdded].map((t) => t.table).join(", ");
      console.log(`Hesap tabloları güncelleniyor: ${tables}`);
      await runMigrations();
    }
    await pool.query(LIBRARY_TABLE_SQL);
    console.log("✓ Veritabanı hazır.");
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Veritabanı hazırlanamadı:", error);
  process.exit(1);
});
