import type { RangeKind, RangePreset } from "./constants";
import type { MovieFilters } from "./schema";

/** The pair of filter fields behind each kind of range. */
export const RANGE_FIELDS = {
  rating: ["ratingMin", "ratingMax"],
  year: ["yearFrom", "yearTo"],
  runtime: ["runtimeMin", "runtimeMax"],
} as const satisfies Record<RangeKind, readonly [keyof MovieFilters, keyof MovieFilters]>;

/** Filters to set for a preset. Both bounds are written, so an old one never lingers. */
export function rangePresetPatch(kind: RangeKind, preset: RangePreset): Partial<MovieFilters> {
  const [minKey, maxKey] = RANGE_FIELDS[kind];
  return { [minKey]: preset.min, [maxKey]: preset.max };
}

/** Patch that removes a range filter entirely. */
export function clearRangePatch(kind: RangeKind): Partial<MovieFilters> {
  const [minKey, maxKey] = RANGE_FIELDS[kind];
  return { [minKey]: undefined, [maxKey]: undefined };
}

export function isRangePresetActive(
  kind: RangeKind,
  preset: RangePreset,
  filters: MovieFilters,
): boolean {
  const [minKey, maxKey] = RANGE_FIELDS[kind];
  return filters[minKey] === preset.min && filters[maxKey] === preset.max;
}

/** Clicking an active preset turns it off; any other click selects it. */
export function toggleRangePreset(
  kind: RangeKind,
  preset: RangePreset,
  filters: MovieFilters,
): Partial<MovieFilters> {
  return isRangePresetActive(kind, preset, filters)
    ? clearRangePatch(kind)
    : rangePresetPatch(kind, preset);
}

/** Adds or removes one value from a multi-select list. */
export function toggleInArray<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** Original-language chips cycle: off → include → exclude → off. */
export function cycleLanguage(
  filters: Pick<MovieFilters, "languages" | "excludeLanguages">,
  code: string,
): Pick<MovieFilters, "languages" | "excludeLanguages"> {
  const without = (list: string[]) => list.filter((l) => l !== code);
  if (filters.languages.includes(code)) {
    return {
      languages: without(filters.languages),
      excludeLanguages: [...filters.excludeLanguages, code],
    };
  }
  if (filters.excludeLanguages.includes(code)) {
    return { languages: filters.languages, excludeLanguages: without(filters.excludeLanguages) };
  }
  return { languages: [...filters.languages, code], excludeLanguages: filters.excludeLanguages };
}
