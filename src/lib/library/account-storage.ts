import {
  EMPTY_LIBRARY,
  isEmptyLibrary,
  mergeLibraries,
  parseLibrary,
  type LibraryState,
} from "./model";
import type { LibraryStorage } from "./storage";

/** Transport to the server. The browser implementation talks to `/api/library`. */
export interface LibraryApi {
  fetch(): Promise<LibraryState>;
  save(state: LibraryState): Promise<void>;
}

export const ACCOUNT_CACHE_PREFIX = "cinematch:library:v1:user:";

interface Options {
  userId: string;
  api: LibraryApi;
  /** The guest library. Its contents are moved into the account on first sync. */
  guest: LibraryStorage;
  cache?: Storage;
  /** Delay before changes are sent, so quick toggles become one request. */
  saveDelayMs?: number;
  /** Target for `storage` and `focus` events. Tests pass a stub. */
  events?: Pick<Window, "addEventListener" | "removeEventListener"> | null;
}

/**
 * Library storage for signed-in users. The server is the source of truth;
 * a per-user copy in localStorage makes the first render instant and keeps
 * tabs in sync. On the first sync any guest favorites are merged into the
 * account and removed from the guest storage.
 */
export function createAccountAdapter({
  userId,
  api,
  guest,
  cache = window.localStorage,
  saveDelayMs = 400,
  events = typeof window === "undefined" ? null : window,
}: Options): LibraryStorage {
  const key = ACCOUNT_CACHE_PREFIX + userId;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let changedBeforeSync = false;
  let synced = false;
  let inFlight: Promise<void> | null = null;

  const readCache = (): LibraryState => {
    try {
      return parseLibrary(cache.getItem(key));
    } catch {
      return EMPTY_LIBRARY;
    }
  };
  const writeCache = (state: LibraryState) => {
    try {
      cache.setItem(key, JSON.stringify(state));
    } catch {
      // Storage full or disabled: the server copy is still saved.
    }
  };

  const push = (state: LibraryState) =>
    api.save(state).catch((error: unknown) => {
      console.warn("[library] could not save to account", error);
    });

  async function sync(onChange: (state: LibraryState) => void, initial: boolean) {
    if (timer) return; // a local change is about to be sent; don't overwrite it
    let next = await api.fetch();
    const guestState = initial ? guest.load() : EMPTY_LIBRARY;
    const needsUpload = !isEmptyLibrary(guestState) || (initial && changedBeforeSync);
    if (initial && changedBeforeSync) next = mergeLibraries(next, readCache());
    if (!isEmptyLibrary(guestState)) next = mergeLibraries(next, guestState);
    if (needsUpload) {
      await api.save(next);
      guest.save(EMPTY_LIBRARY);
    }
    synced = true;
    writeCache(next);
    onChange(next);
  }

  return {
    load: readCache,

    save(state) {
      writeCache(state);
      if (!synced) {
        // Not loaded from the server yet: the first sync merges and uploads this.
        changedBeforeSync = true;
        return;
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        void push(state);
      }, saveDelayMs);
    },

    onExternalChange(callback) {
      const run = (initial: boolean) => {
        inFlight ??= sync(callback, initial)
          .catch((error: unknown) => {
            console.warn("[library] could not load account library", error);
          })
          .finally(() => {
            inFlight = null;
          });
        return inFlight;
      };
      void run(true);

      if (!events) return () => {};
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) callback(parseLibrary(e.newValue));
      };
      // Pick up changes made on another device (or retry a failed first load)
      // when the user comes back to the tab.
      const onFocus = () => void run(!synced);
      events.addEventListener("storage", onStorage as EventListener);
      events.addEventListener("focus", onFocus);
      return () => {
        events.removeEventListener("storage", onStorage as EventListener);
        events.removeEventListener("focus", onFocus);
      };
    },
  };
}

/** Removes every signed-in user's cached library from this browser. */
export function clearAccountCaches(storage: Storage = window.localStorage) {
  for (let i = storage.length - 1; i >= 0; i--) {
    const k = storage.key(i);
    if (k?.startsWith(ACCOUNT_CACHE_PREFIX)) storage.removeItem(k);
  }
}

export const httpLibraryApi: LibraryApi = {
  async fetch() {
    const res = await fetch("/api/library", { cache: "no-store" });
    if (!res.ok) throw new Error(`GET /api/library failed: ${res.status}`);
    return parseLibrary(await res.text());
  },
  async save(state) {
    const body = JSON.stringify(state);
    const res = await fetch("/api/library", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body,
      // Lets a save finish if the tab is closed right after a click (browsers cap this at 64 KB).
      keepalive: body.length < 60_000,
    });
    if (!res.ok) throw new Error(`PUT /api/library failed: ${res.status}`);
  },
};
