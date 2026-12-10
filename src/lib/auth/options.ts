import type { BetterAuthOptions } from "better-auth";
import type { Pool } from "pg";
import type { AuthConfig } from "./config";

/** Better Auth configuration shared by the app and the migration script. */
export function createAuthOptions(config: AuthConfig, pool: Pool) {
  return {
    appName: "CineMatch",
    baseURL: config.baseURL,
    secret: config.secret,
    database: pool,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    socialProviders: config.google
      ? {
          google: {
            clientId: config.google.clientId,
            clientSecret: config.google.clientSecret,
            prompt: "select_account",
          },
        }
      : {},
    session: {
      expiresIn: 60 * 60 * 24 * 30, // 30 days
      updateAge: 60 * 60 * 24, // refresh once a day
    },
  } satisfies BetterAuthOptions;
}
