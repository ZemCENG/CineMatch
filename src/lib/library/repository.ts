import type { Pool } from "pg";
import { EMPTY_LIBRARY, libraryStateSchema, type LibraryState } from "./model";

/** Server-side persistence port for signed-in users' libraries. */
export interface LibraryRepository {
  get(userId: string): Promise<LibraryState>;
  save(userId: string, state: LibraryState): Promise<void>;
}

export const LIBRARY_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS user_library (
  user_id    TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  data       JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
)`;

/**
 * Stores the whole library as one JSON document per user. The library is
 * small and always read and written as a unit, so this keeps queries trivial.
 */
export function createPostgresLibraryRepository(pool: Pool): LibraryRepository {
  return {
    async get(userId) {
      const { rows } = await pool.query<{ data: unknown }>(
        "SELECT data FROM user_library WHERE user_id = $1",
        [userId],
      );
      if (rows.length === 0) return EMPTY_LIBRARY;
      const parsed = libraryStateSchema.safeParse(rows[0].data);
      return parsed.success ? parsed.data : EMPTY_LIBRARY;
    },
    async save(userId, state) {
      await pool.query(
        `INSERT INTO user_library (user_id, data, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (user_id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`,
        [userId, JSON.stringify(state)],
      );
    },
  };
}

export function createMemoryLibraryRepository(): LibraryRepository {
  const data = new Map<string, LibraryState>();
  return {
    get: async (userId) => data.get(userId) ?? EMPTY_LIBRARY,
    save: async (userId, state) => {
      data.set(userId, state);
    },
  };
}
