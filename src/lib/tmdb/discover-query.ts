import {
  DEFAULT_MIN_VOTES,
  DEFAULT_WATCH_REGION,
  MIN_VOTES_FOR_RATING,
  SORT_OPTIONS,
} from "@/lib/filters/constants";
import type { MovieFilters } from "@/lib/filters/schema";

/** Query parameters accepted by TMDB `GET /discover/movie`. */
export type DiscoverQuery = Record<string, string | number | boolean | undefined>;

const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

/** TMDB list syntax: `|` means OR. */
const anyOf = (codes: readonly string[]) => (codes.length ? codes.join("|") : undefined);

/**
 * TMDB has no `without_original_language`, so "everything except X" is sent
 * as "any of all known languages minus X". `allLanguages` is TMDB's own
 * language list, so nothing outside the exclusion is lost.
 */
function originalLanguages(filters: MovieFilters, allLanguages: readonly string[]) {
  const { languages, excludeLanguages } = filters;
  if (languages.length) return anyOf(languages.filter((l) => !excludeLanguages.includes(l)));
  if (excludeLanguages.length && allLanguages.length) {
    return anyOf(allLanguages.filter((l) => !excludeLanguages.includes(l)));
  }
  return undefined;
}

/**
 * Maps app-level filters to TMDB Discover parameters so that all filtering
 * happens on TMDB's side. Nothing is downloaded and filtered in memory.
 *
 * @param today passed in (not read here) so the function stays pure and testable
 * @param allLanguages every language code TMDB knows, needed for exclusions
 * @param watchRegion country whose streaming catalogues the provider filter uses
 */
export function toDiscoverQuery(
  filters: MovieFilters,
  today: Date,
  allLanguages: readonly string[] = [],
  watchRegion: string = DEFAULT_WATCH_REGION,
): DiscoverQuery {
  const providers = filters.providers.length ? filters.providers.join("|") : undefined;
  const sort = SORT_OPTIONS.find((o) => o.value === filters.sort) ?? SORT_OPTIONS[0];
  const ratingMatters =
    filters.sort === "rating" || filters.ratingMin !== undefined || filters.ratingMax !== undefined;

  const query: DiscoverQuery = {
    include_adult: false,
    include_video: false,
    page: filters.page,
    sort_by: sort.tmdb,
    with_genres: filters.genres.length ? filters.genres.join(",") : undefined,
    "vote_average.gte": filters.ratingMin,
    "vote_average.lte": filters.ratingMax,
    // An explicit choice always wins; otherwise a floor keeps results meaningful.
    "vote_count.gte":
      filters.minVotes ?? (ratingMatters ? MIN_VOTES_FOR_RATING : DEFAULT_MIN_VOTES),
    with_origin_country: anyOf(filters.countries),
    with_original_language: originalLanguages(filters, allLanguages),
    "with_runtime.gte": filters.runtimeMin,
    "with_runtime.lte": filters.runtimeMax,
    "primary_release_date.gte": filters.yearFrom ? `${filters.yearFrom}-01-01` : undefined,
    "primary_release_date.lte": filters.yearTo ? `${filters.yearTo}-12-31` : undefined,
    // Only what is included in a subscription or free: not rent/buy.
    with_watch_providers: providers,
    watch_region: providers ? watchRegion : undefined,
    with_watch_monetization_types: providers ? "flatrate|free|ads" : undefined,
  };

  // "Newest" should mean already released, not announced for 2030.
  if (filters.sort === "newest") {
    const todayIso = toIsoDate(today);
    const lte = query["primary_release_date.lte"];
    if (typeof lte !== "string" || lte > todayIso) query["primary_release_date.lte"] = todayIso;
  }

  return Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined));
}
