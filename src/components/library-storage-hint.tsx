"use client";

import { useIsAccountLibrary } from "@/lib/library/store";

export function LibraryStorageHint() {
  return useIsAccountLibrary() ? "Hesabınıza kaydedilir." : "Bu tarayıcıda saklanır.";
}
