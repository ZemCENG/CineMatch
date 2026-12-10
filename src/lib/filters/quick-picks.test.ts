import { describe, expect, it } from "vitest";
import { QUICK_PICKS } from "./constants";
import { isQuickPickActive, quickPickPatch } from "./quick-picks";
import { parseFilters } from "./schema";

const pick = (id: string) => QUICK_PICKS.find((p) => p.id === id)!;

describe("quick picks", () => {
  it("replaces other filters but keeps the user's platforms", () => {
    const current = parseFilters({ genres: "18", country: "TR", platforms: "8" });
    const patch = quickPickPatch(pick("laugh"), current);
    expect(patch.genres).toEqual([35]);
    expect(patch.countries).toEqual([]);
    expect(patch.providers).toEqual([8]);
  });

  it("is active only when the filters match the pick exactly", () => {
    const applied = parseFilters({ ratingMin: "7.5", sort: "rating" });
    expect(isQuickPickActive(pick("best"), applied)).toBe(true);
    expect(isQuickPickActive(pick("best"), { ...applied, genres: [35] })).toBe(false);
    expect(isQuickPickActive(pick("classics"), applied)).toBe(false);
  });

  it("has unique ids", () => {
    expect(new Set(QUICK_PICKS.map((p) => p.id)).size).toBe(QUICK_PICKS.length);
  });
});
