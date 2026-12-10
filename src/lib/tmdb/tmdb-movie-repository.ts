import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { MovieRepository } from "@/lib/movies/movie-repository";
import { getServerEnv } from "@/env";
import { DEFAULT_WATCH_REGION, PROVIDER_OPTION_LIMIT } from "@/lib/filters/constants";
import type { Genre, MovieDetails, MovieSummary, Paginated, WatchProvider } from "@/types/movie";
import { tmdbFetch } from "./client";
import type { MovieFilters } from "@/lib/filters/schema";
import { toDiscoverQuery } from "./discover-query";
import { TmdbError } from "./errors";
import { toMovieDetails, toPaginatedMovies, toProviderList } from "./mappers";
import {
  genreListSchema,
  languageListSchema,
  movieDetailsSchema,
  pagedMoviesSchema,
  providerListSchema,
} from "./schemas";

/*
 * TMDB adapter for `MovieRepository`.
 *
 * Each data function is cached on the server with `"use cache"`: identical
 * requests (same filters, same movie) are served from cache instead of
 * calling TMDB again. Cache keys are derived from the function arguments.
 */

async function getGenres(): Promise<Genre[]> {
  "use cache";
  cacheLife("days");
  cacheTag("tmdb:genres");
  const data = await tmdbFetch("/genre/movie/list", genreListSchema);
  return data.genres;
}

/** Country for streaming availability (TMDB `watch_region`). */
const watchRegion = () => getServerEnv().TMDB_REGION?.toUpperCase() ?? DEFAULT_WATCH_REGION;

async function getWatchProviders(): Promise<WatchProvider[]> {
  "use cache";
  cacheLife("days");
  cacheTag("tmdb:providers");
  const region = watchRegion();
  const data = await tmdbFetch("/watch/providers/movie", providerListSchema, {
    watch_region: region,
  });
  return toProviderList(data, region, PROVIDER_OPTION_LIMIT);
}

/** Every original-language code TMDB uses; needed to express exclusions. */
async function getLanguageCodes(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag("tmdb:languages");
  const data = await tmdbFetch("/configuration/languages", languageListSchema);
  return data.map((l) => l.iso_639_1).sort();
}

async function discover(filters: MovieFilters): Promise<Paginated<MovieSummary>> {
  "use cache";
  cacheLife("hours");
  cacheTag("tmdb:discover");
  const needsLanguageList = filters.excludeLanguages.length > 0 && filters.languages.length === 0;
  const allLanguages = needsLanguageList ? await getLanguageCodes() : [];
  // Built inside the cache scope: "newest" reads the current date, which
  // Cache Components only allows in cached or request-time code.
  const query = toDiscoverQuery(filters, new Date(), allLanguages, watchRegion());
  const data = await tmdbFetch("/discover/movie", pagedMoviesSchema, query);
  return toPaginatedMovies(data);
}

async function search(text: string, page: number): Promise<Paginated<MovieSummary>> {
  "use cache";
  cacheLife("hours");
  cacheTag("tmdb:search");
  const data = await tmdbFetch("/search/movie", pagedMoviesSchema, {
    query: text,
    page,
    include_adult: false,
  });
  return toPaginatedMovies(data);
}

async function getDetails(id: number): Promise<MovieDetails | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(`tmdb:movie:${id}`);
  try {
    const data = await tmdbFetch(`/movie/${id}`, movieDetailsSchema, {
      append_to_response: "credits,images,videos,recommendations,watch/providers",
      // Backdrops are mostly language-neutral; ask for those too.
      include_image_language: "null,en,tr",
    });
    return toMovieDetails(data, watchRegion());
  } catch (error) {
    if (error instanceof TmdbError && error.kind === "not_found") return null;
    throw error;
  }
}

export const tmdbMovieRepository: MovieRepository = {
  getGenres,
  getWatchProviders,
  discover,
  search,
  getDetails,
};
