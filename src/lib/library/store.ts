"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LibraryStore } from "./library-store";
import { isInList, type LibraryItem, type LibraryState, type ListName } from "./model";
import { createLocalStorageAdapter, type LibraryStorage } from "./storage";

/*
 * React bindings for the library. The storage adapter is created lazily so
 * nothing touches `window` during server rendering; the server snapshot is
 * an empty library, which avoids hydration mismatches.
 */

let adapter: LibraryStorage | null = null;
const libraryStore = new LibraryStore(() => (adapter ??= createLocalStorageAdapter()));

export function useLibrary(): LibraryState {
  return useSyncExternalStore(
    libraryStore.subscribe,
    libraryStore.getSnapshot,
    libraryStore.getServerSnapshot,
  );
}

export function useLibraryList(list: ListName): LibraryItem[] {
  return useLibrary()[list];
}

export function useInList(list: ListName, id: number) {
  const active = isInList(useLibrary(), list, id);
  const toggle = useCallback(
    (item: Omit<LibraryItem, "addedAt">) => libraryStore.toggle(list, item),
    [list],
  );
  return { active, toggle };
}

export function removeLibraryItem(list: ListName, id: number) {
  libraryStore.remove(list, id);
}
