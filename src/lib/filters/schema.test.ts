import { describe, expect, it } from "vitest";
import { DEFAULT_SORT } from "./constants";
import { hasActiveFilters, parseFilters, serializeFilters } from "./schema";

describe("parseFilters", () => {
  it("returns defaults for empty params", () => {
    expect(parseFilters({})).toEqual({
      q: undefined,
      genres: [],
      ratingMin: undefined,
      ratingMax: undefined,
      yearFrom: undefined,
      yearTo: undefined,
      runtimeMin: undefined,
      runtimeMax: undefined,
      sort: DEFAULT_SORT,
      page: 1,
    });
  });

  it("parses every supported filter", () => {
    const f = parseFilters({
      q: "  dune ",
      genres: "878,12",
      ratingMin: "6.5",
      ratingMax: "9",
      yearFrom: "1990",
      yearTo: "2020",
      runtimeMin: "90",
      runtimeMax: "150",
      sort: "rating",
      page: "3",
    });
    expect(f).toMatchObject({
      q: "dune",
      genres: [12, 878],
      ratingMin: 6.5,
      ratingMax: 9,
      yearFrom: 1990,
      yearTo: 2020,
      runtimeMin: 90,
      runtimeMax: 150,
      sort: "rating",
      page: 3,
    });
  });

  it("drops invalid values instead of throwing", () => {
    const f = parseFilters({
      genres: "abc,-1,28,28",
      ratingMin: "11",
      yearFrom: "1800",
      runtimeMax: "lots",
      sort: "random",
      page: "9999",
    });
    expect(f.genres).toEqual([28]);
    expect(f.ratingMin).toBeUndefined();
    expect(f.yearFrom).toBeUndefined();
    expect(f.runtimeMax).toBeUndefined();
    expect(f.sort).toBe(DEFAULT_SORT);
    expect(f.page).toBe(1);
  });

  it("swaps inverted ranges", () => {
    const f = parseFilters({ yearFrom: "2020", yearTo: "2000", ratingMin: "8", ratingMax: "5" });
    expect([f.yearFrom, f.yearTo]).toEqual([2000, 2020]);
    expect([f.ratingMin, f.ratingMax]).toEqual([5, 8]);
  });

  it("uses the first value of repeated params", () => {
    expect(parseFilters({ sort: ["newest", "rating"] }).sort).toBe("newest");
  });

  it("accepts URLSearchParams", () => {
    expect(parseFilters(new URLSearchParams("genres=35&page=2"))).toMatchObject({
      genres: [35],
      page: 2,
    });
  });
});

describe("serializeFilters", () => {
  it("omits defaults so URLs stay short", () => {
    expect(serializeFilters(parseFilters({}))).toBe("");
  });

  it("round-trips through parseFilters", () => {
    const original = parseFilters({ genres: "28,35", yearFrom: "2000", sort: "newest", page: "2" });
    expect(parseFilters(new URLSearchParams(serializeFilters(original)))).toEqual(original);
  });
});

describe("hasActiveFilters", () => {
  it("ignores search text, sort and page", () => {
    expect(hasActiveFilters(parseFilters({ q: "x", sort: "rating", page: "4" }))).toBe(false);
    expect(hasActiveFilters(parseFilters({ runtimeMax: "100" }))).toBe(true);
  });
});
