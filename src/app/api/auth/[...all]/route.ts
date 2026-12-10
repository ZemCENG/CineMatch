import { getAuth } from "@/lib/auth/server";

const notConfigured = () => Response.json({ error: "auth_disabled" }, { status: 404 });

function handle(request: Request) {
  const auth = getAuth();
  return auth ? auth.handler(request) : notConfigured();
}

export const GET = handle;
export const POST = handle;
