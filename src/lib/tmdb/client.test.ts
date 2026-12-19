import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { buildTmdbUrl, RETRY_DELAYS_MS, tmdbFetch } from "./client";
import { TmdbError } from "./errors";

const schema = z.object({ ok: z.boolean() });

beforeEach(() => {
  vi.stubEnv("TMDB_ACCESS_TOKEN", "test-token-0123456789abcdef");
  vi.stubEnv("TMDB_LANGUAGE", "tr-TR");
  // Retries wait between attempts; fake timers keep the tests instant.
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

/** Runs the retry back-off timers until the request settles. */
async function settle<T>(promise: Promise<T>): Promise<T> {
  const result = promise.then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );
  await vi.runAllTimersAsync();
  const outcome = await result;
  if (outcome.ok) return outcome.value;
  throw outcome.error;
}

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
    await expect(settle(tmdbFetch("/x", schema))).rejects.toMatchObject({ kind, status });
  });

  it("reports network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(settle(tmdbFetch("/x", schema))).rejects.toMatchObject({ kind: "network" });
  });

  it("rejects unexpected response shapes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ok: "yes" })));
    const error = await tmdbFetch("/x", schema).catch((e) => e);
    expect(error).toBeInstanceOf(TmdbError);
    expect(error.kind).toBe("invalid_response");
  });

  it("retries a transient failure and returns the data", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("fetch failed"))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(settle(tmdbFetch("/x", schema))).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("gives up after the last retry", async () => {
    const fetchMock = vi.fn().mockImplementation(() => new Response(null, { status: 502 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(settle(tmdbFetch("/x", schema))).rejects.toMatchObject({ kind: "upstream" });
    expect(fetchMock).toHaveBeenCalledTimes(1 + RETRY_DELAYS_MS.length);
  });

  it.each([401, 404])("does not retry HTTP %i", async (status) => {
    const fetchMock = vi.fn().mockImplementation(() => new Response(null, { status }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(settle(tmdbFetch("/x", schema))).rejects.toBeInstanceOf(TmdbError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
