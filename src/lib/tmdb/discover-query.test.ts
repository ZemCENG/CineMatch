import { describe, expect, it } from "vitest";
import { DEFAULT_MIN_VOTES, MIN_VOTES_FOR_RATING } from "@/lib/filters/constants";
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
      "vote_count.gte": DEFAULT_MIN_VOTES,
    });
  });

  it("lets an explicit vote count override the defaults", () => {
    expect(toDiscoverQuery(parseFilters({ votes: "0" }), today)["vote_count.gte"]).toBe(0);
    expect(
      toDiscoverQuery(parseFilters({ votes: "10", sort: "rating" }), today)["vote_count.gte"],
    ).toBe(10);
  });

  it("ORs countries and languages together", () => {
    expect(toDiscoverQuery(parseFilters({ country: "US,GB", lang: "en,fr" }), today)).toMatchObject(
      {
        with_origin_country: "GB|US",
        with_original_language: "en|fr",
      },
    );
  });

  it("expresses language exclusion as every other known language", () => {
    const all = ["en", "fr", "ja", "ko", "tr", "xx"];
    expect(
      toDiscoverQuery(parseFilters({ notLang: "ja,ko" }), today, all).with_original_language,
    ).toBe("en|fr|tr|xx");
  });

  it("ignores exclusion when no language list is available", () => {
    expect(
      toDiscoverQuery(parseFilters({ notLang: "ja" }), today).with_original_language,
    ).toBeUndefined();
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

describe("toDiscoverQuery: streaming platforms", () => {
  const today = new Date("2026-06-15T12:00:00Z");

  it("limits results to subscriptions in the watch region", () => {
    const q = toDiscoverQuery(parseFilters({ platforms: "8,337" }), today, [], "TR");
    expect(q.with_watch_providers).toBe("8|337");
    expect(q.watch_region).toBe("TR");
    expect(q.with_watch_monetization_types).toBe("flatrate|free|ads");
  });

  it("sends no watch parameters without platforms", () => {
    const q = toDiscoverQuery(parseFilters({}), today);
    expect(q).not.toHaveProperty("with_watch_providers");
    expect(q).not.toHaveProperty("watch_region");
  });
});
