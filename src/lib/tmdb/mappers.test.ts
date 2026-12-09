import { describe, expect, it } from "vitest";
import { pickTrailerKey, toMovieDetails, toPaginatedMovies, TMDB_MAX_PAGE } from "./mappers";
import { movieDetailsSchema, pagedMoviesSchema } from "./schemas";

const rawMovie = {
  id: 1,
  title: "Dune",
  overview: "Spice.",
  poster_path: "/p.jpg",
  backdrop_path: null,
  release_date: "2021-09-15",
  vote_average: 7.789,
  vote_count: 1000,
  genre_ids: [878],
};

describe("toPaginatedMovies", () => {
  it("maps results and caps total pages", () => {
    const page = toPaginatedMovies(
      pagedMoviesSchema.parse({
        page: 1,
        total_pages: 9000,
        total_results: 1,
        results: [rawMovie],
      }),
    );
    expect(page.totalPages).toBe(TMDB_MAX_PAGE);
    expect(page.results[0]).toEqual({
      id: 1,
      title: "Dune",
      overview: "Spice.",
      posterPath: "/p.jpg",
      backdropPath: null,
      releaseDate: "2021-09-15",
      year: 2021,
      rating: 7.8,
      voteCount: 1000,
      genreIds: [878],
    });
  });

  it("handles missing release dates", () => {
    const page = toPaginatedMovies(
      pagedMoviesSchema.parse({
        page: 1,
        total_pages: 1,
        total_results: 1,
        results: [{ ...rawMovie, release_date: "" }],
      }),
    );
    expect(page.results[0]).toMatchObject({ releaseDate: null, year: null });
  });
});

describe("pickTrailerKey", () => {
  it("prefers official YouTube trailers", () => {
    expect(
      pickTrailerKey([
        { key: "teaser", site: "YouTube", type: "Teaser" },
        { key: "vimeo", site: "Vimeo", type: "Trailer", official: true },
        { key: "fan", site: "YouTube", type: "Trailer", official: false },
        { key: "official", site: "YouTube", type: "Trailer", official: true },
      ]),
    ).toBe("official");
  });

  it("returns null when nothing fits", () => {
    expect(pickTrailerKey([])).toBeNull();
  });
});

describe("toMovieDetails", () => {
  it("extracts directors, ordered cast and fills defaults", () => {
    const details = toMovieDetails(
      movieDetailsSchema.parse({
        ...rawMovie,
        runtime: 155,
        genres: [{ id: 878, name: "Bilim-Kurgu" }],
        credits: {
          cast: [
            { id: 2, name: "B", character: "Side", order: 1 },
            { id: 3, name: "A", character: "Lead", order: 0 },
          ],
          crew: [
            { id: 9, name: "Denis Villeneuve", job: "Director" },
            { id: 8, name: "Someone", job: "Editor" },
          ],
        },
      }),
    );
    expect(details.directors).toEqual([{ id: 9, name: "Denis Villeneuve", job: "Director" }]);
    expect(details.cast.map((c) => c.name)).toEqual(["A", "B"]);
    expect(details.backdrops).toEqual([]);
    expect(details.trailerYoutubeKey).toBeNull();
    expect(details.recommendations).toEqual([]);
    expect(details).not.toHaveProperty("genreIds");
  });
});
