import { MIN_VOTES_FOR_RATING, SORT_OPTIONS } from "@/lib/filters/constants";
import type { MovieFilters } from "@/lib/filters/schema";

/** Query parameters accepted by TMDB `GET /discover/movie`. */
export type DiscoverQuery = Record<string, string | number | boolean | undefined>;

const toIsoDate = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Maps app-level filters to TMDB Discover parameters so that all filtering
 * happens on TMDB's side. Nothing is downloaded and filtered in memory.
 *
 * @param today passed in (not read here) so the function stays pure and testable
 */
export function toDiscoverQuery(filters: MovieFilters, today: Date): DiscoverQuery {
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
    "vote_count.gte": ratingMatters ? MIN_VOTES_FOR_RATING : undefined,
    "with_runtime.gte": filters.runtimeMin,
    "with_runtime.lte": filters.runtimeMax,
    "primary_release_date.gte": filters.yearFrom ? `${filters.yearFrom}-01-01` : undefined,
    "primary_release_date.lte": filters.yearTo ? `${filters.yearTo}-12-31` : undefined,
  };

  // "Newest" should mean already released, not announced for 2030.
  if (filters.sort === "newest") {
    const todayIso = toIsoDate(today);
    const lte = query["primary_release_date.lte"];
    if (typeof lte !== "string" || lte > todayIso) query["primary_release_date.lte"] = todayIso;
  }

  return Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined));
}
