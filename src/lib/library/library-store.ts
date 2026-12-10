import {
  EMPTY_LIBRARY,
  removeFromList,
  toggleInList,
  type LibraryItem,
  type LibraryState,
  type ListName,
} from "./model";
import type { LibraryStorage } from "./storage";

/**
 * Framework-agnostic observable store. Shaped for React's
 * `useSyncExternalStore` (subscribe / getSnapshot / getServerSnapshot),
 * but has no React dependency, so it is trivially unit-testable.
 */
export class LibraryStore {
  private state: LibraryState | null = null;
  private readonly listeners = new Set<() => void>();
  private detachExternal: (() => void) | null = null;

  constructor(private storage: () => LibraryStorage) {}

  /**
   * Swaps the persistence backend, e.g. guest (localStorage) ⇄ account
   * (server) when the user signs in or out. Subscribers get the new data.
   */
  setStorage(storage: () => LibraryStorage) {
    this.storage = storage;
    this.detachExternal?.();
    this.detachExternal = null;
    this.state = null;
    if (this.listeners.size > 0) this.attachExternal();
    this.emit();
  }

  getSnapshot = (): LibraryState => {
    this.state ??= this.storage().load();
    return this.state;
  };

  getServerSnapshot = (): LibraryState => EMPTY_LIBRARY;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    this.attachExternal();
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.detachExternal?.();
        this.detachExternal = null;
      }
    };
  };

  toggle(list: ListName, item: Omit<LibraryItem, "addedAt">) {
    this.commit(toggleInList(this.getSnapshot(), list, item));
  }

  remove(list: ListName, id: number) {
    this.commit(removeFromList(this.getSnapshot(), list, id));
  }

  private commit(next: LibraryState) {
    this.state = next;
    this.storage().save(next);
    this.emit();
  }

  private attachExternal() {
    this.detachExternal ??= this.storage().onExternalChange((next) => {
      this.state = next;
      this.emit();
    });
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }
}
