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

export type RangeKind = "rating" | "year" | "runtime";

/** A one-click range, e.g. "7+" or "1990s". A missing bound means open-ended. */
export interface RangePreset {
  id: string;
  label: string;
  min?: number;
  max?: number;
}

/**
 * Ready-made ranges shown as chips. Typing exact numbers is still possible
 * under "Gelişmiş", but most people only want "good", "recent" or "short".
 */
export const RANGE_PRESETS: Record<RangeKind, readonly RangePreset[]> = {
  rating: [
    { id: "6", label: "6+", min: 6 },
    { id: "7", label: "7+", min: 7 },
    { id: "8", label: "8+", min: 8 },
  ],
  year: [
    { id: "2020s", label: "2020'ler", min: 2020 },
    { id: "2010s", label: "2010'lar", min: 2010, max: 2019 },
    { id: "2000s", label: "2000'ler", min: 2000, max: 2009 },
    { id: "1990s", label: "90'lar", min: 1990, max: 1999 },
    { id: "1980s", label: "80'ler", min: 1980, max: 1989 },
    { id: "older", label: "Daha eski", max: 1979 },
  ],
  runtime: [
    { id: "short", label: "90 dk altı", max: 90 },
    { id: "medium", label: "90–120 dk", min: 90, max: 120 },
    { id: "long", label: "2 saat üstü", min: 120 },
  ],
};

/** Country used for "where to watch" data when `TMDB_REGION` is not set. */
export const DEFAULT_WATCH_REGION = "TR";

/** How many streaming services the filter panel offers. */
export const PROVIDER_OPTION_LIMIT = 12;

/** Max number of streaming services accepted from the URL. */
export const MAX_PROVIDERS = 20;

/** TMDB genre ids used by the quick picks. Names come from TMDB at runtime. */
const GENRE = {
  comedy: 35,
  thriller: 53,
  horror: 27,
  romance: 10749,
  family: 10751,
  scienceFiction: 878,
  animation: 16,
} as const;

export interface QuickPick {
  id: string;
  label: string;
  emoji: string;
  /** Filters this pick sets. Everything else is cleared, except platforms. */
  set: {
    genres?: number[];
    ratingMin?: number;
    yearTo?: number;
    runtimeMax?: number;
    sort?: SortKey;
  };
}

/**
 * One-click starting points for people who don't want to tune filters.
 * Order matters: the most common moods come first.
 */
export const QUICK_PICKS: readonly QuickPick[] = [
  { id: "laugh", label: "Kahkaha", emoji: "😂", set: { genres: [GENRE.comedy] } },
  { id: "thrill", label: "Gerilim", emoji: "😰", set: { genres: [GENRE.thriller] } },
  { id: "horror", label: "Korku", emoji: "👻", set: { genres: [GENRE.horror] } },
  { id: "romance", label: "Romantik", emoji: "💕", set: { genres: [GENRE.romance] } },
  { id: "family", label: "Aileyle", emoji: "👨‍👩‍👧", set: { genres: [GENRE.family] } },
  { id: "animation", label: "Animasyon", emoji: "🎨", set: { genres: [GENRE.animation] } },
  { id: "scifi", label: "Bilim kurgu", emoji: "🚀", set: { genres: [GENRE.scienceFiction] } },
  { id: "short", label: "Kısa ve iyi", emoji: "⏱️", set: { runtimeMax: 100, ratingMin: 6.5 } },
  { id: "best", label: "En iyiler", emoji: "🏆", set: { ratingMin: 7.5, sort: "rating" } },
  {
    id: "classics",
    label: "Klasikler",
    emoji: "🎞️",
    set: { yearTo: 1990, ratingMin: 7, sort: "rating" },
  },
];

/** How many of the top result pages "Surprise me" picks from. */
export const RANDOM_PICK_PAGES = 10;
