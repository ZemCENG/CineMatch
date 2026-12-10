import { describe, expect, it, vi } from "vitest";
import { ACCOUNT_CACHE_PREFIX, clearAccountCaches, createAccountAdapter } from "./account-storage";
import { EMPTY_LIBRARY, mergeLibraries, type LibraryItem, type LibraryState } from "./model";
import { createMemoryAdapter } from "./storage";

const item = (id: number, addedAt: string): LibraryItem => ({
  id,
  title: `Film ${id}`,
  posterPath: null,
  year: 2000,
  rating: 7,
  addedAt,
});
const lib = (favorites: LibraryItem[], watchlist: LibraryItem[] = []): LibraryState => ({
  version: 1,
  favorites,
  watchlist,
});

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    clear: () => map.clear(),
  };
}

function fakeApi(initial: LibraryState = EMPTY_LIBRARY) {
  let server = initial;
  return {
    get server() {
      return server;
    },
    fetch: vi.fn(async () => server),
    save: vi.fn(async (s: LibraryState) => {
      server = s;
    }),
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("mergeLibraries", () => {
  it("unions lists, keeps the earliest addedAt and sorts newest first", () => {
    const a = lib([item(1, "2024-01-02"), item(2, "2024-01-05")]);
    const b = lib([item(1, "2024-01-01"), item(3, "2024-01-03")], [item(9, "2024-02-01")]);
    const merged = mergeLibraries(a, b);
    expect(merged.favorites.map((i) => i.id)).toEqual([2, 3, 1]);
    expect(merged.favorites.find((i) => i.id === 1)?.addedAt).toBe("2024-01-01");
    expect(merged.watchlist.map((i) => i.id)).toEqual([9]);
  });
});

describe("createAccountAdapter", () => {
  it("moves the guest library into the account on first sync", async () => {
    const api = fakeApi(lib([item(1, "2024-01-01")]));
    const guest = createMemoryAdapter(lib([item(2, "2024-02-01")]));
    const cache = memoryStorage();
    const adapter = createAccountAdapter({ userId: "u1", api, guest, cache, events: null });

    const onChange = vi.fn();
    adapter.onExternalChange(onChange);
    await flush();

    expect(api.server.favorites.map((i) => i.id)).toEqual([2, 1]);
    expect(guest.load()).toEqual(EMPTY_LIBRARY);
    expect(onChange).toHaveBeenCalledWith(api.server);
    expect(adapter.load()).toEqual(api.server);
  });

  it("does not upload when there is nothing to merge", async () => {
    const api = fakeApi(lib([item(1, "2024-01-01")]));
    const adapter = createAccountAdapter({
      userId: "u1",
      api,
      guest: createMemoryAdapter(),
      cache: memoryStorage(),
      events: null,
    });
    adapter.onExternalChange(() => {});
    await flush();
    expect(api.save).not.toHaveBeenCalled();
  });

  it("debounces saves after the first sync", async () => {
    vi.useFakeTimers();
    try {
      const api = fakeApi();
      const adapter = createAccountAdapter({
        userId: "u1",
        api,
        guest: createMemoryAdapter(),
        cache: memoryStorage(),
        events: null,
        saveDelayMs: 100,
      });
      adapter.onExternalChange(() => {});
      await vi.runAllTimersAsync();

      adapter.save(lib([item(1, "2024-01-01")]));
      adapter.save(lib([item(1, "2024-01-01"), item(2, "2024-01-02")]));
      expect(api.save).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(100);
      expect(api.save).toHaveBeenCalledOnce();
      expect(api.server.favorites).toHaveLength(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps changes made before the first sync finished", async () => {
    const api = fakeApi(lib([item(1, "2024-01-01")]));
    const adapter = createAccountAdapter({
      userId: "u1",
      api,
      guest: createMemoryAdapter(),
      cache: memoryStorage(),
      events: null,
    });
    adapter.save(lib([item(5, "2024-03-01")]));
    adapter.onExternalChange(() => {});
    await flush();
    expect(api.server.favorites.map((i) => i.id)).toEqual([5, 1]);
  });

  it("clearAccountCaches removes only account copies", () => {
    const storage = memoryStorage();
    storage.setItem(ACCOUNT_CACHE_PREFIX + "u1", "{}");
    storage.setItem("cinematch:library:v1", "{}");
    clearAccountCaches(storage);
    expect(storage.length).toBe(1);
    expect(storage.getItem("cinematch:library:v1")).toBe("{}");
  });
});
