import { z } from "zod";

/**
 * Runtime validation of the TMDB responses we depend on. Only the fields the
 * app uses are declared; unknown fields are stripped.
 */

const nullableString = z
  .string()
  .nullish()
  .transform((v) => v ?? null);

export const movieResultSchema = z.object({
  id: z.number(),
  title: z.string(),
  overview: z.string().default(""),
  poster_path: nullableString,
  backdrop_path: nullableString,
  release_date: z.string().nullish(),
  vote_average: z.number().default(0),
  vote_count: z.number().default(0),
  genre_ids: z.array(z.number()).default([]),
});

export const pagedMoviesSchema = z.object({
  page: z.number(),
  total_pages: z.number(),
  total_results: z.number(),
  results: z.array(movieResultSchema),
});

export const genreSchema = z.object({ id: z.number(), name: z.string() });

export const genreListSchema = z.object({ genres: z.array(genreSchema) });

export const watchProviderSchema = z.object({
  provider_id: z.number(),
  provider_name: z.string(),
  logo_path: nullableString,
  display_priority: z.number().default(999),
});

const providerArray = z.array(watchProviderSchema).default([]);

export const watchRegionSchema = z.object({
  link: nullableString,
  flatrate: providerArray,
  free: providerArray,
  ads: providerArray,
  rent: providerArray,
  buy: providerArray,
});

/** `GET /watch/providers/movie?watch_region=XX` */
export const providerListSchema = z.object({
  results: z
    .array(
      watchProviderSchema.extend({
        display_priorities: z.record(z.string(), z.number()).default({}),
      }),
    )
    .default([]),
});

export const movieDetailsSchema = movieResultSchema.omit({ genre_ids: true }).extend({
  tagline: nullableString,
  runtime: z.number().nullish(),
  homepage: nullableString,
  genres: z.array(genreSchema).default([]),
  credits: z
    .object({
      cast: z
        .array(
          z.object({
            id: z.number(),
            name: z.string(),
            character: z.string().nullish(),
            profile_path: nullableString,
            order: z.number().default(999),
          }),
        )
        .default([]),
      crew: z.array(z.object({ id: z.number(), name: z.string(), job: z.string() })).default([]),
    })
    .default({ cast: [], crew: [] }),
  images: z
    .object({ backdrops: z.array(z.object({ file_path: z.string() })).default([]) })
    .default({ backdrops: [] }),
  videos: z
    .object({
      results: z
        .array(
          z.object({
            key: z.string(),
            site: z.string(),
            type: z.string(),
            official: z.boolean().optional(),
          }),
        )
        .default([]),
    })
    .default({ results: [] }),
  recommendations: z
    .object({ results: z.array(movieResultSchema).default([]) })
    .default({ results: [] }),
  "watch/providers": z
    .object({ results: z.record(z.string(), watchRegionSchema).default({}) })
    .default({ results: {} }),
});

export type TmdbMovieResult = z.infer<typeof movieResultSchema>;
export type TmdbPagedMovies = z.infer<typeof pagedMoviesSchema>;
export type TmdbMovieDetails = z.infer<typeof movieDetailsSchema>;
export type TmdbWatchProvider = z.infer<typeof watchProviderSchema>;
export type TmdbWatchRegion = z.infer<typeof watchRegionSchema>;
export type TmdbProviderList = z.infer<typeof providerListSchema>;

/** `GET /configuration/languages` */
export const languageListSchema = z.array(z.object({ iso_639_1: z.string() }));
