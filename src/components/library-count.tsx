"use client";

import { useLibraryList } from "@/lib/library/store";
import type { ListName } from "@/lib/library/model";

export function LibraryCount({ list }: { list: ListName }) {
  const count = useLibraryList(list).length;
  if (!count) return null;
  return (
    <span
      className="rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-zinc-950"
      aria-label={`${count} film`}
    >
      {count}
    </span>
  );
}
