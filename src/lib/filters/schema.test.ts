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
      countries: [],
      languages: [],
      excludeLanguages: [],
      providers: [],
      minVotes: undefined,
      sort: DEFAULT_SORT,
      page: 1,
    });
  });

  it("parses country, language and vote filters", () => {
    const f = parseFilters({
      country: "us, tr,TR,xyz",
      lang: "EN,ko",
      notLang: "ko,ja",
      votes: "200",
    });
    expect(f.countries).toEqual(["TR", "US"]);
    // "ko" is both wanted and excluded: exclusion wins.
    expect(f.languages).toEqual(["en"]);
    expect(f.excludeLanguages).toEqual(["ja", "ko"]);
    expect(f.minVotes).toBe(200);
  });

  it("drops invalid region codes and vote counts", () => {
    const f = parseFilters({ country: "1,usa,", lang: "english", votes: "-5" });
    expect(f.countries).toEqual([]);
    expect(f.languages).toEqual([]);
    expect(f.minVotes).toBeUndefined();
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
    const original = parseFilters({
      genres: "28,35",
      yearFrom: "2000",
      country: "US,GB",
      lang: "en",
      notLang: "ja",
      votes: "0",
      sort: "newest",
      page: "2",
    });
    expect(parseFilters(new URLSearchParams(serializeFilters(original)))).toEqual(original);
  });
});

describe("hasActiveFilters", () => {
  it("ignores search text, sort and page", () => {
    expect(hasActiveFilters(parseFilters({ q: "x", sort: "rating", page: "4" }))).toBe(false);
    expect(hasActiveFilters(parseFilters({ runtimeMax: "100" }))).toBe(true);
    expect(hasActiveFilters(parseFilters({ notLang: "ja" }))).toBe(true);
    expect(hasActiveFilters(parseFilters({ votes: "0" }))).toBe(true);
  });
});

describe("streaming platform filter", () => {
  it("parses, de-duplicates and round-trips platform ids", () => {
    const f = parseFilters({ platforms: "337,8,abc,8,-1" });
    expect(f.providers).toEqual([8, 337]);
    expect(hasActiveFilters(f)).toBe(true);
    expect(serializeFilters(f)).toBe("platforms=8%2C337");
  });
});
