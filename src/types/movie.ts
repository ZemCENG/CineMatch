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
}

export interface Paginated<T> {
  page: number;
  totalPages: number;
  totalResults: number;
  results: T[];
}
