export const SORT_OPTIONS = [
  { value: "popular", label: "Popülerlik", tmdb: "popularity.desc" },
  { value: "rating", label: "Puan (yüksekten)", tmdb: "vote_average.desc" },
  { value: "newest", label: "En yeni", tmdb: "primary_release_date.desc" },
  { value: "oldest", label: "En eski", tmdb: "primary_release_date.asc" },
  { value: "votes", label: "Oy sayısı", tmdb: "vote_count.desc" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortKey = "popular";

export const LIMITS = {
  rating: { min: 0, max: 10 },
  year: { min: 1900, max: new Date().getFullYear() + 3 },
  runtime: { min: 0, max: 400 },
  page: { min: 1, max: 500 },
  queryLength: 100,
} as const;

/**
 * Minimum vote count applied when the user sorts or filters by rating, so a
 * film with a single 10/10 vote does not top the list.
 */
export const MIN_VOTES_FOR_RATING = 150;
