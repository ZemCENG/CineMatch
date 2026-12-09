import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { MovieRepository } from "@/lib/movies/movie-repository";
import type { Genre, MovieDetails, MovieSummary, Paginated } from "@/types/movie";
import { tmdbFetch } from "./client";
import { toDiscoverQuery, type DiscoverQuery } from "./discover-query";
import { TmdbError } from "./errors";
import { toMovieDetails, toPaginatedMovies } from "./mappers";
import { genreListSchema, movieDetailsSchema, pagedMoviesSchema } from "./schemas";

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

async function discoverByQuery(query: DiscoverQuery): Promise<Paginated<MovieSummary>> {
  "use cache";
  cacheLife("hours");
  cacheTag("tmdb:discover");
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
      append_to_response: "credits,images,videos,recommendations",
      // Backdrops are mostly language-neutral; ask for those too.
      include_image_language: "null,en,tr",
    });
    return toMovieDetails(data);
  } catch (error) {
    if (error instanceof TmdbError && error.kind === "not_found") return null;
    throw error;
  }
}

export const tmdbMovieRepository: MovieRepository = {
  getGenres,
  discover: (filters) => discoverByQuery(toDiscoverQuery(filters)),
  search,
  getDetails,
};
