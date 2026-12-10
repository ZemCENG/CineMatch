import { describe, expect, it } from "vitest";
import { parseFilters } from "@/lib/filters/schema";
import { activeFilterChips } from "./active-filters";

describe("activeFilterChips", () => {
  it("has no chips for the default view", () => {
    expect(activeFilterChips(parseFilters({}), [])).toEqual([]);
  });

  it("builds one removable chip per value", () => {
    const f = parseFilters({ genres: "28,35", country: "TR", notLang: "ja", yearFrom: "2000" });
    const chips = activeFilterChips(f, [{ id: 28, name: "Aksiyon" }]);
    expect(chips.map((c) => c.label)).toEqual([
      "Aksiyon",
      "Tür 35",
      "Türkiye",
      "Japonca hariç",
      "Yıl ≥ 2000",
    ]);
    expect(chips[0].remove).toEqual({ genres: [35] });
    expect(chips[3].remove).toEqual({ excludeLanguages: [] });
  });
});
