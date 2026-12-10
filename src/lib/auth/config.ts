import { z } from "zod";

/**
 * Accounts are optional. When the database URL or auth secret is missing the
 * app runs in guest-only mode: no sign-in button, libraries stay in the
 * browser. Google sign-in is enabled only when both of its keys are set.
 *
 * Kept free of `server-only` and path aliases so `scripts/db-migrate.ts` can
 * import it too.
 */

const optional = z
  .string()
  .trim()
  .transform((v) => v || undefined)
  .optional();

const authEnvSchema = z.object({
  DATABASE_URL: optional,
  BETTER_AUTH_SECRET: optional,
  BETTER_AUTH_URL: optional,
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
});

export interface AuthConfig {
  databaseUrl: string;
  secret: string;
  baseURL?: string;
  google?: { clientId: string; clientSecret: string };
}

export interface AuthCapabilities {
  enabled: boolean;
  google: boolean;
  email: boolean;
}

export function readAuthConfig(env: Record<string, string | undefined> = process.env) {
  const e = authEnvSchema.parse(env);
  if (!e.DATABASE_URL || !e.BETTER_AUTH_SECRET) return null;
  if (e.BETTER_AUTH_SECRET.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
  }
  const config: AuthConfig = {
    databaseUrl: e.DATABASE_URL,
    secret: e.BETTER_AUTH_SECRET,
    baseURL: e.BETTER_AUTH_URL,
  };
  if (e.GOOGLE_CLIENT_ID && e.GOOGLE_CLIENT_SECRET) {
    config.google = { clientId: e.GOOGLE_CLIENT_ID, clientSecret: e.GOOGLE_CLIENT_SECRET };
  }
  return config;
}

export function toCapabilities(config: AuthConfig | null): AuthCapabilities {
  return { enabled: config !== null, google: Boolean(config?.google), email: config !== null };
}
