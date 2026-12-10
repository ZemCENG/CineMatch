import { getAuth, getUserId } from "@/lib/auth/server";
import { readAuthConfig } from "@/lib/auth/config";
import { getPool } from "@/lib/db/pool";
import { createLibraryHandlers } from "@/lib/library/handlers";
import { createPostgresLibraryRepository } from "@/lib/library/repository";

function handlers() {
  const config = readAuthConfig();
  if (!config || !getAuth()) return null;
  return createLibraryHandlers({
    repository: createPostgresLibraryRepository(getPool(config.databaseUrl)),
    getUserId,
  });
}

const disabled = () => Response.json({ error: "auth_disabled" }, { status: 404 });

export async function GET(request: Request) {
  return handlers()?.GET(request) ?? disabled();
}

export async function PUT(request: Request) {
  return handlers()?.PUT(request) ?? disabled();
}
