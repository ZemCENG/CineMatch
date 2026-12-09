import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { buildTmdbUrl, tmdbFetch } from "./client";
import { TmdbError } from "./errors";

const schema = z.object({ ok: z.boolean() });

beforeEach(() => {
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test-token-0123456789abcdef");
  vi.stubEnv("TMDB_LANGUAGE", "tr-TR");
});

describe("buildTmdbUrl", () => {
  it("skips empty params", () => {
    const url = buildTmdbUrl("/discover/movie", { page: 2, with_genres: undefined, q: "" });
    expect(url.toString()).toBe("https://api.themoviedb.org/3/discover/movie?page=2");
  });
});

describe("tmdbFetch", () => {
  it("sends the token as a bearer header, never in the URL", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(tmdbFetch("/x", schema)).resolves.toEqual({ ok: true });

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).not.toContain("test-token");
    expect(String(url)).toContain("language=tr-TR");
    expect(init.headers.Authorization).toBe("Bearer test-token-0123456789abcdef");
  });

  it.each([
    [401, "unauthorized"],
    [404, "not_found"],
    [429, "rate_limited"],
    [503, "upstream"],
  ])("maps HTTP %i to %s", async (status, kind) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status })));
    await expect(tmdbFetch("/x", schema)).rejects.toMatchObject({ kind, status });
  });

  it("reports network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(tmdbFetch("/x", schema)).rejects.toMatchObject({ kind: "network" });
  });

  it("rejects unexpected response shapes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ok: "yes" })));
    const error = await tmdbFetch("/x", schema).catch((e) => e);
    expect(error).toBeInstanceOf(TmdbError);
    expect(error.kind).toBe("invalid_response");
  });
});
