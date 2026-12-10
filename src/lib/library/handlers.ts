import { libraryUploadSchema } from "./model";
import type { LibraryRepository } from "./repository";

/**
 * HTTP logic for `/api/library`, independent of Next.js and the database so
 * it can be unit-tested with an in-memory repository.
 */
export interface LibraryHandlerDeps {
  repository: LibraryRepository;
  getUserId: (headers: Headers) => Promise<string | null>;
}

const MAX_BODY_BYTES = 2_000_000;
const noStore = { "Cache-Control": "private, no-store" };

const unauthorized = () =>
  Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });

export function createLibraryHandlers({ repository, getUserId }: LibraryHandlerDeps) {
  return {
    async GET(request: Request) {
      const userId = await getUserId(request.headers);
      if (!userId) return unauthorized();
      return Response.json(await repository.get(userId), { headers: noStore });
    },

    async PUT(request: Request) {
      const userId = await getUserId(request.headers);
      if (!userId) return unauthorized();

      const text = await request.text();
      if (text.length > MAX_BODY_BYTES) {
        return Response.json({ error: "too_large" }, { status: 413, headers: noStore });
      }
      let body: unknown;
      try {
        body = JSON.parse(text);
      } catch {
        return Response.json({ error: "invalid_json" }, { status: 400, headers: noStore });
      }
      const parsed = libraryUploadSchema.safeParse(body);
      if (!parsed.success) {
        return Response.json({ error: "invalid_library" }, { status: 400, headers: noStore });
      }
      await repository.save(userId, parsed.data);
      return new Response(null, { status: 204, headers: noStore });
    },
  };
}
