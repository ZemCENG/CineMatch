import type { MovieFilters } from "@/lib/filters/schema";
import type { Genre, MovieDetails, MovieSummary, Paginated, WatchProvider } from "@/types/movie";

/**
 * Port (in hexagonal terms) for movie data. UI code depends on this
 * abstraction, never on TMDB directly (Dependency Inversion). Adding another
 * provider or a test double means writing a new implementation, not touching
 * pages or components (Open/Closed).
 */
export interface MovieRepository {
  getGenres(): Promise<Genre[]>;
  /** Streaming services available in the configured country, most popular first. */
  getWatchProviders(): Promise<WatchProvider[]>;
  discover(filters: MovieFilters): Promise<Paginated<MovieSummary>>;
  search(text: string, page: number): Promise<Paginated<MovieSummary>>;
  /** Resolves to `null` when the movie does not exist. */
  getDetails(id: number): Promise<MovieDetails | null>;
}
