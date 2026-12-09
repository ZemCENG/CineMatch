"use client";

import Link from "next/link";
import { removeLibraryItem, useLibraryList } from "@/lib/library/store";
import type { ListName } from "@/lib/library/model";
import { MoviePoster } from "./movie-poster";
import { RatingBadge } from "./rating-badge";
import { EmptyState } from "./states";

const EMPTY_COPY: Record<ListName, string> = {
  favorites: "Henüz favori filminiz yok.",
  watchlist: "İzleme listeniz boş.",
};

export function LibraryView({ list }: { list: ListName }) {
  const items = useLibraryList(list);

  if (items.length === 0) {
    return (
      <EmptyState title={EMPTY_COPY[list]}>
        <Link href="/" className="text-amber-400 hover:underline">
          Film keşfetmeye başlayın
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {items.map((item) => (
        <li key={item.id} className="group relative">
          <Link href={`/movie/${item.id}`} className="block">
            <MoviePoster path={item.posterPath} title={item.title} />
            <h3 className="mt-2 line-clamp-1 text-sm font-medium text-zinc-100">{item.title}</h3>
          </Link>
          <div className="mt-1 flex items-center justify-between text-xs text-zinc-400">
            <span>{item.year ?? "—"}</span>
            <RatingBadge rating={item.rating} />
          </div>
          <button
            type="button"
            onClick={() => removeLibraryItem(list, item.id)}
            aria-label={`${item.title} listeden kaldır`}
            className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-zinc-950/80 text-zinc-100 backdrop-blur transition hover:text-rose-400"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}
