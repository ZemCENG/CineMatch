import "server-only";
import { tmdbMovieRepository } from "@/lib/tmdb/tmdb-movie-repository";
import type { MovieRepository } from "./movie-repository";

/**
 * Composition root: the one place that decides which implementation the app
 * uses. Swap this line to change data providers.
 */
export const movieRepository: MovieRepository = tmdbMovieRepository;

export type { MovieRepository };
