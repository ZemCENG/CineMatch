import { describe, expect, it } from "vitest";
import { RANGE_PRESETS } from "./constants";
import {
  cycleLanguage,
  isRangePresetActive,
  rangePresetPatch,
  toggleInArray,
  toggleRangePreset,
} from "./range-presets";
import { parseFilters } from "./schema";

const preset = (kind: keyof typeof RANGE_PRESETS, id: string) =>
  RANGE_PRESETS[kind].find((p) => p.id === id)!;

describe("range presets", () => {
  it("writes both bounds, clearing a stale one", () => {
    expect(rangePresetPatch("year", preset("year", "2020s"))).toEqual({
      yearFrom: 2020,
      yearTo: undefined,
    });
  });

  it("is active only when both bounds match", () => {
    const nineties = preset("year", "1990s");
    expect(
      isRangePresetActive("year", nineties, parseFilters({ yearFrom: "1990", yearTo: "1999" })),
    ).toBe(true);
    expect(isRangePresetActive("year", nineties, parseFilters({ yearFrom: "1990" }))).toBe(false);
  });

  it("toggles off when clicked again", () => {
    const seven = preset("rating", "7");
    const on = parseFilters({ ratingMin: "7" });
    expect(toggleRangePreset("rating", seven, on)).toEqual({
      ratingMin: undefined,
      ratingMax: undefined,
    });
    expect(toggleRangePreset("rating", seven, parseFilters({}))).toEqual({
      ratingMin: 7,
      ratingMax: undefined,
    });
  });

  it("produces values the URL parser accepts", () => {
    for (const [kind, presets] of Object.entries(RANGE_PRESETS)) {
      for (const p of presets) {
        const k = kind as keyof typeof RANGE_PRESETS;
        const patch = rangePresetPatch(k, p);
        const raw = Object.fromEntries(
          Object.entries(patch)
            .filter(([, v]) => v !== undefined)
            .map(([key, v]) => [key, String(v)]),
        );
        expect(isRangePresetActive(k, p, parseFilters(raw))).toBe(true);
      }
    }
  });
});

describe("toggleInArray", () => {
  it("adds and removes", () => {
    expect(toggleInArray([1, 2], 3)).toEqual([1, 2, 3]);
    expect(toggleInArray([1, 2], 1)).toEqual([2]);
  });
});

describe("cycleLanguage", () => {
  const empty = { languages: [], excludeLanguages: [] };

  it("goes off → include → exclude → off", () => {
    const included = cycleLanguage(empty, "ja");
    expect(included).toEqual({ languages: ["ja"], excludeLanguages: [] });
    const excluded = cycleLanguage(included, "ja");
    expect(excluded).toEqual({ languages: [], excludeLanguages: ["ja"] });
    expect(cycleLanguage(excluded, "ja")).toEqual(empty);
  });
});
