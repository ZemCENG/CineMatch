import { DEFAULT_SORT, type QuickPick } from "./constants";
import { EMPTY_FILTERS, type MovieFilters } from "./schema";

/**
 * Filters to apply for a quick pick. Starts from a clean slate so results
 * are predictable, but keeps the user's streaming platforms: "what can I
 * watch on my subscriptions" should survive a change of mood.
 */
export function quickPickPatch(pick: QuickPick, current: MovieFilters): Partial<MovieFilters> {
  return {
    ...EMPTY_FILTERS,
    providers: current.providers,
    sort: DEFAULT_SORT,
    ...pick.set,
    q: undefined,
  };
}

const sameNumbers = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

/** True when the current filters are exactly what the pick would produce. */
export function isQuickPickActive(pick: QuickPick, current: MovieFilters): boolean {
  const expected = { ...current, ...quickPickPatch(pick, current) } as MovieFilters;
  return (
    sameNumbers(expected.genres, current.genres) &&
    expected.countries.length === current.countries.length &&
    expected.languages.length === current.languages.length &&
    expected.excludeLanguages.length === current.excludeLanguages.length &&
    expected.ratingMin === current.ratingMin &&
    expected.ratingMax === current.ratingMax &&
    expected.yearFrom === current.yearFrom &&
    expected.yearTo === current.yearTo &&
    expected.runtimeMin === current.runtimeMin &&
    expected.runtimeMax === current.runtimeMax &&
    expected.minVotes === current.minVotes &&
    expected.sort === current.sort
  );
}
