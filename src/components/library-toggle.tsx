"use client";

import { useInList } from "@/lib/library/store";
import type { LibraryItem, ListName } from "@/lib/library/model";

const COPY: Record<ListName, { add: string; remove: string; icon: [string, string] }> = {
  favorites: { add: "Favorilere ekle", remove: "Favorilerden çıkar", icon: ["♡", "♥"] },
  watchlist: {
    add: "İzleme listesine ekle",
    remove: "İzleme listesinden çıkar",
    icon: ["＋", "✓"],
  },
};

interface Props {
  list: ListName;
  movie: Omit<LibraryItem, "addedAt">;
  variant?: "icon" | "full";
}

export function LibraryToggle({ list, movie, variant = "icon" }: Props) {
  const { active, toggle } = useInList(list, movie.id);
  const copy = COPY[list];
  const label = active ? copy.remove : copy.add;

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={() => toggle(movie)}
        aria-pressed={active}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
          active
            ? "bg-amber-400 text-zinc-950 hover:bg-amber-300"
            : "border border-zinc-600 text-zinc-100 hover:border-amber-400 hover:text-amber-400"
        }`}
      >
        <span aria-hidden>{copy.icon[active ? 1 : 0]}</span>
        {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(movie)}
      aria-pressed={active}
      aria-label={`${movie.title}: ${label}`}
      title={label}
      className={`flex size-8 items-center justify-center rounded-full bg-zinc-950/80 text-base backdrop-blur transition hover:scale-110 ${
        active ? "text-amber-400" : "text-zinc-100"
      }`}
    >
      <span aria-hidden>{copy.icon[active ? 1 : 0]}</span>
    </button>
  );
}
