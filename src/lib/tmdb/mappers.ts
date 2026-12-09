import type { MovieDetails, MovieSummary, Paginated } from "@/types/movie";
import type { TmdbMovieDetails, TmdbMovieResult, TmdbPagedMovies } from "./schemas";

/** TMDB never serves more than 500 pages for list endpoints. */
export const TMDB_MAX_PAGE = 500;

function parseYear(date: string | null | undefined): number | null {
  if (!date) return null;
  const year = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

export function toMovieSummary(raw: TmdbMovieResult): MovieSummary {
  return {
    id: raw.id,
    title: raw.title,
    overview: raw.overview,
    posterPath: raw.poster_path,
    backdropPath: raw.backdrop_path,
    releaseDate: raw.release_date || null,
    year: parseYear(raw.release_date),
    rating: Math.round(raw.vote_average * 10) / 10,
    voteCount: raw.vote_count,
    genreIds: raw.genre_ids,
  };
}

export function toPaginatedMovies(raw: TmdbPagedMovies): Paginated<MovieSummary> {
  return {
    page: raw.page,
    totalPages: Math.min(raw.total_pages, TMDB_MAX_PAGE),
    totalResults: raw.total_results,
    results: raw.results.map(toMovieSummary),
  };
}

export function pickTrailerKey(videos: TmdbMovieDetails["videos"]["results"]): string | null {
  const youtube = videos.filter((v) => v.site === "YouTube");
  const trailer =
    youtube.find((v) => v.type === "Trailer" && v.official) ??
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser");
  return trailer?.key ?? null;
}

export function toMovieDetails(raw: TmdbMovieDetails): MovieDetails {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { genreIds, ...summary } = toMovieSummary({ ...raw, genre_ids: [] });
  return {
    ...summary,
    tagline: raw.tagline || null,
    runtime: raw.runtime ?? null,
    homepage: raw.homepage || null,
    genres: raw.genres,
    directors: raw.credits.crew
      .filter((c) => c.job === "Director")
      .map(({ id, name, job }) => ({ id, name, job })),
    cast: [...raw.credits.cast]
      .sort((a, b) => a.order - b.order)
      .slice(0, 12)
      .map((c) => ({
        id: c.id,
        name: c.name,
        character: c.character ?? "",
        profilePath: c.profile_path,
      })),
    backdrops: raw.images.backdrops.slice(0, 8).map((b) => b.file_path),
    trailerYoutubeKey: pickTrailerKey(raw.videos.results),
    recommendations: raw.recommendations.results.slice(0, 12).map(toMovieSummary),
  };
}
