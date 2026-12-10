"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LibraryStore } from "./library-store";
import { isInList, type LibraryItem, type LibraryState, type ListName } from "./model";
import { clearAccountCaches, createAccountAdapter, httpLibraryApi } from "./account-storage";
import { createLocalStorageAdapter, type LibraryStorage } from "./storage";

/*
 * React bindings for the library. The storage adapter is created lazily so
 * nothing touches `window` during server rendering; the server snapshot is
 * an empty library, which avoids hydration mismatches.
 */

let guestAdapter: LibraryStorage | null = null;
const guestStorage = () => (guestAdapter ??= createLocalStorageAdapter());
const libraryStore = new LibraryStore(guestStorage);
let currentOwner: string | null = null;
const ownerListeners = new Set<() => void>();

/**
 * Points the library at the signed-in user's account, or back to the guest
 * library in this browser when `userId` is `null`.
 */
export function setLibraryOwner(userId: string | null) {
  if (userId === currentOwner) return;
  const signedOut = currentOwner !== null && userId === null;
  currentOwner = userId;
  ownerListeners.forEach((l) => l());
  if (signedOut) clearAccountCaches();
  if (userId === null) {
    libraryStore.setStorage(guestStorage);
    return;
  }
  const adapter = createAccountAdapter({ userId, api: httpLibraryApi, guest: guestStorage() });
  libraryStore.setStorage(() => adapter);
}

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

/** `true` while the library is saved to a signed-in account. */
export function useIsAccountLibrary(): boolean {
  return useSyncExternalStore(
    (listener) => {
      ownerListeners.add(listener);
      return () => ownerListeners.delete(listener);
    },
    () => currentOwner !== null,
    () => false,
  );
}
