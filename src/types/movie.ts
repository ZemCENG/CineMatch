/**
 * Domain types used across the UI. They are deliberately decoupled from the
 * raw TMDB response shapes (see `lib/tmdb/schemas.ts`), so a change in the
 * upstream API only touches the mapping layer.
 */

export interface Genre {
  id: number;
  name: string;
}

export interface MovieSummary {
  id: number;
  title: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  releaseDate: string | null;
  year: number | null;
  rating: number;
  voteCount: number;
  genreIds: number[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
}

/** A streaming / rental service, e.g. Netflix. */
export interface WatchProvider {
  id: number;
  name: string;
  logoPath: string | null;
}

/** Where a movie can be watched in one country. Data: JustWatch via TMDB. */
export interface WatchAvailability {
  /** TMDB page that lists every offer with deep links. */
  link: string | null;
  /** Included in a subscription, or free (with or without ads). */
  stream: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

export interface MovieDetails extends Omit<MovieSummary, "genreIds"> {
  tagline: string | null;
  runtime: number | null;
  genres: Genre[];
  directors: CrewMember[];
  cast: CastMember[];
  backdrops: string[];
  trailerYoutubeKey: string | null;
  homepage: string | null;
  recommendations: MovieSummary[];
  /** `null` when there is no offer in the configured country. */
  watch: WatchAvailability | null;
}

export interface Paginated<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}
