import "server-only";
import { z } from "zod";

const envSchema = z.object({
  TMDB_ACCESS_TOKEN: z
    .string({
      error: "TMDB_ACCESS_TOKEN is missing. Copy .env.example to .env.local and fill it in.",
    })
    .min(20, "TMDB_ACCESS_TOKEN looks too short. Use the v4 'API Read Access Token'."),
  TMDB_LANGUAGE: z.string().default("tr-TR"),
  TMDB_REGION: z.string().length(2).optional(),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | undefined;

/**
 * Lazily validated server environment. Validation happens on first use
 * (not at import time) so `next build` works without secrets.
 */
export function getServerEnv(): ServerEnv {
  cached ??= envSchema.parse(process.env);
  return cached;
}
