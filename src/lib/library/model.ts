import { z } from "zod";

/**
 * Personal library (favorites + watchlist). Pure functions only; persistence
 * lives in `store.ts`. Keeping a small snapshot of each movie means the
 * library pages render instantly, without a TMDB call per item.
 */

export const LIST_NAMES = ["favorites", "watchlist"] as const;
export type ListName = (typeof LIST_NAMES)[number];

export const libraryItemSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  posterPath: z.string().nullable(),
  year: z.number().nullable(),
  rating: z.number(),
  addedAt: z.string(),
});

export type LibraryItem = z.infer<typeof libraryItemSchema>;

export const libraryStateSchema = z.object({
  version: z.literal(1),
  favorites: z.array(libraryItemSchema),
  watchlist: z.array(libraryItemSchema),
});

export type LibraryState = z.infer<typeof libraryStateSchema>;

export const EMPTY_LIBRARY: LibraryState = { version: 1, favorites: [], watchlist: [] };

export function parseLibrary(raw: string | null): LibraryState {
  if (!raw) return EMPTY_LIBRARY;
  try {
    const result = libraryStateSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : EMPTY_LIBRARY;
  } catch {
    return EMPTY_LIBRARY;
  }
}

export function isInList(state: LibraryState, list: ListName, id: number): boolean {
  return state[list].some((item) => item.id === id);
}

export function toggleInList(
  state: LibraryState,
  list: ListName,
  item: Omit<LibraryItem, "addedAt">,
  now: Date = new Date(),
): LibraryState {
  const exists = isInList(state, list, item.id);
  return {
    ...state,
    [list]: exists
      ? state[list].filter((i) => i.id !== item.id)
      : [{ ...item, addedAt: now.toISOString() }, ...state[list]],
  };
}

export function removeFromList(state: LibraryState, list: ListName, id: number): LibraryState {
  return { ...state, [list]: state[list].filter((i) => i.id !== id) };
}

/**
 * Combines two libraries without losing anything: the union of both lists,
 * newest first. When a movie is in both, the earlier `addedAt` wins. Used when
 * a guest signs in and their browser library is moved into the account.
 */
export function mergeLibraries(a: LibraryState, b: LibraryState): LibraryState {
  const mergeList = (x: LibraryItem[], y: LibraryItem[]) => {
    const byId = new Map<number, LibraryItem>();
    for (const item of [...x, ...y]) {
      const existing = byId.get(item.id);
      if (!existing || item.addedAt < existing.addedAt) byId.set(item.id, item);
    }
    return [...byId.values()].sort((p, q) => q.addedAt.localeCompare(p.addedAt));
  };
  return {
    version: 1,
    favorites: mergeList(a.favorites, b.favorites),
    watchlist: mergeList(a.watchlist, b.watchlist),
  };
}

export function isEmptyLibrary(state: LibraryState): boolean {
  return state.favorites.length === 0 && state.watchlist.length === 0;
}

/** Upper bound per list for data stored on the server. */
export const MAX_LIST_SIZE = 5000;

export const libraryUploadSchema = libraryStateSchema.extend({
  favorites: z.array(libraryItemSchema).max(MAX_LIST_SIZE),
  watchlist: z.array(libraryItemSchema).max(MAX_LIST_SIZE),
});
