import "server-only";
import type { z } from "zod";
import { getServerEnv } from "@/env";
import { TmdbError, errorKindFromStatus, isTransientTmdbError } from "./errors";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const REQUEST_TIMEOUT_MS = 6_000;
/**
 * Waits before each retry. A cold first request (DNS, TLS, an empty cache)
 * fails now and then; one quick retry hides that from the user.
 */
export const RETRY_DELAYS_MS = [250, 750] as const;

export type QueryValue = string | number | boolean | undefined | null;
export type QueryParams = Record<string, QueryValue>;

export function buildTmdbUrl(path: string, params: QueryParams = {}): URL {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }
  return url;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The single place that talks to TMDB. Runs only on the server, so the access
 * token never reaches the browser. Every response is validated with Zod and
 * every failure is normalised into a `TmdbError`. Transient failures
 * (network, timeout, 429, 5xx) are retried a couple of times.
 */
export async function tmdbFetch<S extends z.ZodType>(
  path: string,
  schema: S,
  params: QueryParams = {},
): Promise<z.infer<S>> {
  const env = getServerEnv();
  const url = buildTmdbUrl(path, { language: env.TMDB_LANGUAGE, ...params });

  for (let attempt = 0; ; attempt++) {
    try {
      return await fetchOnce(url, path, schema, env.TMDB_ACCESS_TOKEN);
    } catch (error) {
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay === undefined || !isTransientTmdbError(error)) throw error;
      await sleep(delay);
    }
  }
}

async function fetchOnce<S extends z.ZodType>(
  url: URL,
  path: string,
  schema: S,
  token: string,
): Promise<z.infer<S>> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new TmdbError("timeout", `TMDB request timed out: ${path}`);
    }
    throw new TmdbError("network", `TMDB is unreachable: ${path}`);
  }

  if (!response.ok) {
    throw new TmdbError(
      errorKindFromStatus(response.status),
      `TMDB responded ${response.status} for ${path}`,
      response.status,
    );
  }

  const json: unknown = await response.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new TmdbError("invalid_response", `Unexpected TMDB response shape for ${path}`);
  }
  return parsed.data;
}
