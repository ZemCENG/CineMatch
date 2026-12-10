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

/**
 * Minimum vote count applied by default (when the user has not chosen one),
 * so barely-known titles do not crowd out films people actually watched.
 * Users can lower it, down to 0, from the filter panel.
 */
export const DEFAULT_MIN_VOTES = 50;

export const VOTE_LIMITS = { min: 0, max: 100_000 } as const;

/** Max number of countries / languages accepted per list from the URL. */
export const MAX_REGION_CODES = 40;

/**
 * Origin countries offered in the filter panel (ISO 3166-1 alpha-2).
 * Labels come from `Intl.DisplayNames`, see `labels.ts`.
 */
export const COUNTRY_OPTIONS = [
  "TR",
  "US",
  "GB",
  "FR",
  "DE",
  "IT",
  "ES",
  "CA",
  "AU",
  "IE",
  "SE",
  "DK",
  "NO",
  "NL",
  "BE",
  "PL",
  "RU",
  "MX",
  "BR",
  "AR",
  "IN",
  "JP",
  "KR",
  "CN",
  "HK",
  "IR",
] as const;

/**
 * Original languages offered in the filter panel (TMDB uses ISO 639-1,
 * plus `cn` for Cantonese).
 */
export const LANGUAGE_OPTIONS = [
  "tr",
  "en",
  "fr",
  "de",
  "it",
  "es",
  "sv",
  "da",
  "no",
  "pl",
  "ru",
  "pt",
  "fa",
  "hi",
  "ja",
  "ko",
  "zh",
  "cn",
  "th",
] as const;

/** East, South and Southeast Asian languages, used by the Asia presets. */
export const ASIAN_LANGUAGES = [
  "ja",
  "ko",
  "zh",
  "cn",
  "hi",
  "ta",
  "te",
  "ml",
  "kn",
  "bn",
  "mr",
  "pa",
  "th",
  "vi",
  "id",
  "ms",
  "tl",
] as const;

export const EUROPEAN_COUNTRIES = [
  "GB",
  "IE",
  "FR",
  "DE",
  "AT",
  "CH",
  "IT",
  "ES",
  "PT",
  "NL",
  "BE",
  "LU",
  "SE",
  "DK",
  "NO",
  "FI",
  "IS",
  "PL",
  "CZ",
  "HU",
  "RO",
  "GR",
] as const;

export interface RegionPreset {
  id: string;
  label: string;
  countries: readonly string[];
  languages: readonly string[];
  excludeLanguages: readonly string[];
}

/** One-click country/language combinations. Applying one replaces the others. */
export const REGION_PRESETS: readonly RegionPreset[] = [
  {
    id: "hollywood",
    label: "Hollywood",
    countries: ["US"],
    languages: ["en"],
    excludeLanguages: [],
  },
  { id: "turkish", label: "Türk filmleri", countries: ["TR"], languages: [], excludeLanguages: [] },
  {
    id: "europe",
    label: "Avrupa",
    countries: EUROPEAN_COUNTRIES,
    languages: [],
    excludeLanguages: [],
  },
  { id: "asia", label: "Asya", countries: [], languages: ASIAN_LANGUAGES, excludeLanguages: [] },
  {
    id: "no-asia",
    label: "Asya filmlerini gizle",
    countries: [],
    languages: [],
    excludeLanguages: ASIAN_LANGUAGES,
  },
];
