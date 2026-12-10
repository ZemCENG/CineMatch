import { describe, expect, it, vi } from "vitest";
import { LibraryStore } from "./library-store";
import { EMPTY_LIBRARY, parseLibrary, toggleInList } from "./model";
import { createMemoryAdapter } from "./storage";

const dune = { id: 1, title: "Dune", posterPath: null, year: 2021, rating: 7.8 };
const alien = { id: 2, title: "Alien", posterPath: null, year: 1979, rating: 8.2 };

describe("library model", () => {
  it("toggles items and puts the newest first", () => {
    let s = toggleInList(EMPTY_LIBRARY, "favorites", dune);
    s = toggleInList(s, "favorites", alien);
    expect(s.favorites.map((m) => m.id)).toEqual([2, 1]);
    s = toggleInList(s, "favorites", dune);
    expect(s.favorites.map((m) => m.id)).toEqual([2]);
    expect(s.watchlist).toEqual([]);
  });

  it("recovers from corrupted storage", () => {
    expect(parseLibrary("{not json")).toBe(EMPTY_LIBRARY);
    expect(
      parseLibrary(JSON.stringify({ version: 1, favorites: [{ id: "x" }], watchlist: [] })),
    ).toBe(EMPTY_LIBRARY);
  });
});

describe("LibraryStore", () => {
  it("persists changes and notifies subscribers", () => {
    const storage = createMemoryAdapter();
    const store = new LibraryStore(() => storage);
    const listener = vi.fn();
    store.subscribe(listener);

    store.toggle("watchlist", dune);

    expect(listener).toHaveBeenCalledOnce();
    expect(storage.load().watchlist.map((m) => m.id)).toEqual([1]);
    expect(store.getSnapshot()).toBe(storage.load());
  });

  it("keeps snapshots referentially stable between changes", () => {
    const store = new LibraryStore(() => createMemoryAdapter());
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("removes items", () => {
    const store = new LibraryStore(() => createMemoryAdapter());
    store.toggle("favorites", dune);
    store.remove("favorites", 1);
    expect(store.getSnapshot().favorites).toEqual([]);
  });

  it("uses an empty server snapshot", () => {
    const store = new LibraryStore(() => createMemoryAdapter());
    store.toggle("favorites", dune);
    expect(store.getServerSnapshot()).toBe(EMPTY_LIBRARY);
  });
});

describe("LibraryStore.setStorage", () => {
  it("switches backends and notifies subscribers", () => {
    const store = new LibraryStore(() => createMemoryAdapter());
    store.toggle("favorites", dune);
    const listener = vi.fn();
    store.subscribe(listener);

    const account = createMemoryAdapter();
    account.save({ version: 1, favorites: [], watchlist: [] });
    store.setStorage(() => account);

    expect(listener).toHaveBeenCalled();
    expect(store.getSnapshot().favorites).toEqual([]);
    store.toggle("watchlist", alien);
    expect(account.load().watchlist.map((m) => m.id)).toEqual([2]);
  });
});
