import { z } from "zod";
import { DEFAULT_SORT, LIMITS, SORT_OPTIONS, type SortKey } from "./constants";

/**
 * The URL is the single source of truth for discovery state. This module
 * turns untrusted search params into a fully typed, sanitised `MovieFilters`
 * object. Invalid values are dropped instead of throwing, so a hand-edited
 * URL never breaks the page.
 */

export interface MovieFilters {
  q?: string;
  genres: number[];
  ratingMin?: number;
  ratingMax?: number;
  yearFrom?: number;
  yearTo?: number;
  runtimeMin?: number;
  runtimeMax?: number;
  sort: SortKey;
  page: number;
}

export type RawSearchParams = Record<string, string | string[] | undefined>;

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);

const optionalNumber = (min: number, max: number, int = true) =>
  z
    .preprocess(
      (v) => {
        const value = first(v);
        if (value === undefined || value === "") return undefined;
        return Number(value);
      },
      (int ? z.number().int() : z.number()).min(min).max(max).optional(),
    )
    .catch(undefined);

const sortKeys = SORT_OPTIONS.map((o) => o.value) as [SortKey, ...SortKey[]];

const filtersSchema = z.object({
  q: z
    .preprocess(first, z.string().trim().max(LIMITS.queryLength).optional())
    .transform((v) => (v ? v : undefined))
    .catch(undefined),
  genres: z
    .preprocess(
      (v) =>
        String(first(v) ?? "")
          .split(",")
          .map((s) => Number.parseInt(s, 10))
          .filter((n) => Number.isInteger(n) && n > 0),
      z.array(z.number()),
    )
    .transform((ids) => [...new Set(ids)].sort((a, b) => a - b))
    .catch([]),
  ratingMin: optionalNumber(LIMITS.rating.min, LIMITS.rating.max, false),
  ratingMax: optionalNumber(LIMITS.rating.min, LIMITS.rating.max, false),
  yearFrom: optionalNumber(LIMITS.year.min, LIMITS.year.max),
  yearTo: optionalNumber(LIMITS.year.min, LIMITS.year.max),
  runtimeMin: optionalNumber(LIMITS.runtime.min, LIMITS.runtime.max),
  runtimeMax: optionalNumber(LIMITS.runtime.min, LIMITS.runtime.max),
  sort: z.preprocess(first, z.enum(sortKeys)).catch(DEFAULT_SORT),
  page: z
    .preprocess(
      (v) => Number(first(v) ?? 1),
      z.number().int().min(LIMITS.page.min).max(LIMITS.page.max),
    )
    .catch(1),
});

function orderRange<T extends number | undefined>(a: T, b: T): [T, T] {
  return a !== undefined && b !== undefined && a > b ? [b, a] : [a, b];
}

export function parseFilters(params: RawSearchParams | URLSearchParams): MovieFilters {
  const raw = params instanceof URLSearchParams ? Object.fromEntries(params.entries()) : params;
  const f = filtersSchema.parse(raw);

  const [ratingMin, ratingMax] = orderRange(f.ratingMin, f.ratingMax);
  const [yearFrom, yearTo] = orderRange(f.yearFrom, f.yearTo);
  const [runtimeMin, runtimeMax] = orderRange(f.runtimeMin, f.runtimeMax);

  return { ...f, ratingMin, ratingMax, yearFrom, yearTo, runtimeMin, runtimeMax };
}

/** Inverse of `parseFilters`: builds a canonical, minimal query string. */
export function serializeFilters(filters: Partial<MovieFilters>): string {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  };

  set("q", filters.q);
  if (filters.genres?.length) set("genres", filters.genres.join(","));
  set("ratingMin", filters.ratingMin);
  set("ratingMax", filters.ratingMax);
  set("yearFrom", filters.yearFrom);
  set("yearTo", filters.yearTo);
  set("runtimeMin", filters.runtimeMin);
  set("runtimeMax", filters.runtimeMax);
  if (filters.sort && filters.sort !== DEFAULT_SORT) set("sort", filters.sort);
  if (filters.page && filters.page > 1) set("page", filters.page);

  return params.toString();
}

export function hasActiveFilters(filters: MovieFilters): boolean {
  return (
    filters.genres.length > 0 ||
    [
      filters.ratingMin,
      filters.ratingMax,
      filters.yearFrom,
      filters.yearTo,
      filters.runtimeMin,
      filters.runtimeMax,
    ].some((v) => v !== undefined)
  );
}
