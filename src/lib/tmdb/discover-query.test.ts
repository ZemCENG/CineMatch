import { describe, expect, it } from "vitest";
import { MIN_VOTES_FOR_RATING } from "@/lib/filters/constants";
import { parseFilters } from "@/lib/filters/schema";
import { toDiscoverQuery } from "./discover-query";

const today = new Date("2026-06-15T12:00:00Z");

describe("toDiscoverQuery", () => {
  it("maps the default view to a popularity query", () => {
    expect(toDiscoverQuery(parseFilters({}), today)).toEqual({
      include_adult: false,
      include_video: false,
      page: 1,
      sort_by: "popularity.desc",
    });
  });

  it("pushes every filter down to TMDB", () => {
    const q = toDiscoverQuery(
      parseFilters({
        genres: "28,878",
        ratingMin: "7",
        ratingMax: "9",
        yearFrom: "2000",
        yearTo: "2010",
        runtimeMin: "90",
        runtimeMax: "120",
        page: "2",
      }),
      today,
    );
    expect(q).toMatchObject({
      page: 2,
      with_genres: "28,878",
      "vote_average.gte": 7,
      "vote_average.lte": 9,
      "vote_count.gte": MIN_VOTES_FOR_RATING,
      "primary_release_date.gte": "2000-01-01",
      "primary_release_date.lte": "2010-12-31",
      "with_runtime.gte": 90,
      "with_runtime.lte": 120,
    });
  });

  it("requires a minimum vote count when sorting by rating", () => {
    expect(toDiscoverQuery(parseFilters({ sort: "rating" }), today)).toMatchObject({
      sort_by: "vote_average.desc",
      "vote_count.gte": MIN_VOTES_FOR_RATING,
    });
  });

  it("excludes unreleased films when sorting by newest", () => {
    expect(toDiscoverQuery(parseFilters({ sort: "newest" }), today)).toMatchObject({
      "primary_release_date.lte": "2026-06-15",
    });
    expect(
      toDiscoverQuery(parseFilters({ sort: "newest", yearTo: "2015" }), today)[
        "primary_release_date.lte"
      ],
    ).toBe("2015-12-31");
  });
});
