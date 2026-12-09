import { EMPTY_LIBRARY, parseLibrary, type LibraryState } from "./model";

/**
 * Persistence port for the personal library. The store depends on this
 * interface only, so moving from localStorage to a backend API (after adding
 * auth) means adding one adapter, not rewriting the UI.
 */
export interface LibraryStorage {
  load(): LibraryState;
  save(state: LibraryState): void;
  /** Notifies when the data changes outside this tab. Returns an unsubscribe function. */
  onExternalChange(callback: (state: LibraryState) => void): () => void;
}

export const LIBRARY_STORAGE_KEY = "cinematch:library:v1";

export function createLocalStorageAdapter(
  storage: Storage = window.localStorage,
  key = LIBRARY_STORAGE_KEY,
): LibraryStorage {
  return {
    load() {
      try {
        return parseLibrary(storage.getItem(key));
      } catch {
        return EMPTY_LIBRARY;
      }
    },
    save(state) {
      try {
        storage.setItem(key, JSON.stringify(state));
      } catch {
        // Quota exceeded or storage disabled (private mode): keep in-memory state.
      }
    },
    onExternalChange(callback) {
      const handler = (e: StorageEvent) => {
        if (e.key === key) callback(parseLibrary(e.newValue));
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    },
  };
}

export function createMemoryAdapter(initial: LibraryState = EMPTY_LIBRARY): LibraryStorage {
  let state = initial;
  return {
    load: () => state,
    save: (next) => {
      state = next;
    },
    onExternalChange: () => () => {},
  };
}
