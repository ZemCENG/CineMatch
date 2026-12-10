import "server-only";
import { betterAuth } from "better-auth";
import { getPool } from "@/lib/db/pool";
import { readAuthConfig, toCapabilities, type AuthCapabilities } from "./config";
import { createAuthOptions } from "./options";

function build() {
  const config = readAuthConfig();
  if (!config) return null;
  return betterAuth(createAuthOptions(config, getPool(config.databaseUrl)));
}

type Auth = NonNullable<ReturnType<typeof build>>;
let cached: Auth | null | undefined;

/** The Better Auth instance, or `null` when accounts are not configured. */
export function getAuth(): Auth | null {
  if (cached === undefined) cached = build();
  return cached;
}

export function getAuthCapabilities(): AuthCapabilities {
  return toCapabilities(readAuthConfig());
}

/** Returns the signed-in user's id, or `null` for guests. */
export async function getUserId(headers: Headers): Promise<string | null> {
  const session = await getAuth()?.api.getSession({ headers });
  return session?.user.id ?? null;
}
