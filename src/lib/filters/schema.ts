import { z } from "zod";
import {
  DEFAULT_SORT,
  LIMITS,
  MAX_PROVIDERS,
  MAX_REGION_CODES,
  SORT_OPTIONS,
  VOTE_LIMITS,
  type SortKey,
} from "./constants";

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
  /** Origin countries (ISO 3166-1, upper case). Any of them matches. */
  countries: string[];
  /** Original languages (ISO 639-1, lower case). Any of them matches. */
  languages: string[];
  /** Original languages to leave out. */
  excludeLanguages: string[];
  /** Streaming service ids (TMDB). Any of them matches. */
  providers: number[];
  /** Minimum vote count. `undefined` means "use the default". */
  minVotes?: number;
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

/** Comma separated list of 2-letter codes, normalised, de-duplicated and sorted. */
const codeList = (kind: "country" | "language") =>
  z
    .preprocess(
      (v) =>
        String(first(v) ?? "")
          .split(",")
          .map((s) => s.trim())
          .map((s) => (kind === "country" ? s.toUpperCase() : s.toLowerCase()))
          .filter((s) => /^[A-Za-z]{2}$/.test(s)),
      z.array(z.string()),
    )
    .transform((codes) => [...new Set(codes)].sort().slice(0, MAX_REGION_CODES))
    .catch([]);

/** Comma separated list of positive integer ids, de-duplicated and sorted. */
const idList = (max: number) =>
  z
    .preprocess(
      (v) =>
        String(first(v) ?? "")
          .split(",")
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isInteger(n) && n > 0),
      z.array(z.number()),
    )
    .transform((ids) => [...new Set(ids)].sort((a, b) => a - b).slice(0, max))
    .catch([]);

const sortKeys = SORT_OPTIONS.map((o) => o.value) as [SortKey, ...SortKey[]];

const filtersSchema = z.object({
  q: z
    .preprocess(first, z.string().trim().max(LIMITS.queryLength).optional())
    .transform((v) => (v ? v : undefined))
    .catch(undefined),
  genres: idList(50),
  providers: idList(MAX_PROVIDERS),
  ratingMin: optionalNumber(LIMITS.rating.min, LIMITS.rating.max, false),
  ratingMax: optionalNumber(LIMITS.rating.min, LIMITS.rating.max, false),
  yearFrom: optionalNumber(LIMITS.year.min, LIMITS.year.max),
  yearTo: optionalNumber(LIMITS.year.min, LIMITS.year.max),
  runtimeMin: optionalNumber(LIMITS.runtime.min, LIMITS.runtime.max),
  runtimeMax: optionalNumber(LIMITS.runtime.min, LIMITS.runtime.max),
  countries: codeList("country"),
  languages: codeList("language"),
  excludeLanguages: codeList("language"),
  minVotes: optionalNumber(VOTE_LIMITS.min, VOTE_LIMITS.max),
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

/** URL parameter names. Short, because they end up in shared links. */
const URL_KEYS = {
  countries: "country",
  languages: "lang",
  excludeLanguages: "notLang",
  minVotes: "votes",
  providers: "platforms",
} as const;

export function parseFilters(params: RawSearchParams | URLSearchParams): MovieFilters {
  const raw: RawSearchParams =
    params instanceof URLSearchParams ? Object.fromEntries(params.entries()) : params;
  const f = filtersSchema.parse({
    ...raw,
    countries: raw[URL_KEYS.countries],
    languages: raw[URL_KEYS.languages],
    excludeLanguages: raw[URL_KEYS.excludeLanguages],
    minVotes: raw[URL_KEYS.minVotes],
    providers: raw[URL_KEYS.providers],
  });

  const [ratingMin, ratingMax] = orderRange(f.ratingMin, f.ratingMax);
  const [yearFrom, yearTo] = orderRange(f.yearFrom, f.yearTo);
  const [runtimeMin, runtimeMax] = orderRange(f.runtimeMin, f.runtimeMax);

  // A language cannot be both wanted and excluded: exclusion wins.
  const languages = f.languages.filter((l) => !f.excludeLanguages.includes(l));

  return { ...f, languages, ratingMin, ratingMax, yearFrom, yearTo, runtimeMin, runtimeMax };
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
  if (filters.countries?.length) set(URL_KEYS.countries, filters.countries.join(","));
  if (filters.languages?.length) set(URL_KEYS.languages, filters.languages.join(","));
  if (filters.excludeLanguages?.length)
    set(URL_KEYS.excludeLanguages, filters.excludeLanguages.join(","));
  if (filters.providers?.length) set(URL_KEYS.providers, filters.providers.join(","));
  set(URL_KEYS.minVotes, filters.minVotes);
  if (filters.sort && filters.sort !== DEFAULT_SORT) set("sort", filters.sort);
  if (filters.page && filters.page > 1) set("page", filters.page);

  return params.toString();
}

export function hasActiveFilters(filters: MovieFilters): boolean {
  return (
    filters.genres.length > 0 ||
    filters.countries.length > 0 ||
    filters.languages.length > 0 ||
    filters.excludeLanguages.length > 0 ||
    filters.providers.length > 0 ||
    [
      filters.ratingMin,
      filters.ratingMax,
      filters.yearFrom,
      filters.yearTo,
      filters.runtimeMin,
      filters.runtimeMax,
      filters.minVotes,
    ].some((v) => v !== undefined)
  );
}

/** Patch that clears every filter, keeping search text and sort. */
export const EMPTY_FILTERS: Partial<MovieFilters> = {
  genres: [],
  countries: [],
  languages: [],
  excludeLanguages: [],
  providers: [],
  ratingMin: undefined,
  ratingMax: undefined,
  yearFrom: undefined,
  yearTo: undefined,
  runtimeMin: undefined,
  runtimeMax: undefined,
  minVotes: undefined,
};
