"use client";

import { useEffect, useState } from "react";

const DEBOUNCE_MS = 400;

interface Props {
  value: string;
  onSearch: (q: string | undefined) => void;
}

export function SearchBox({ value, onSearch }: Props) {
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);

  // The URL changed from outside (back button, "clear search"): follow it.
  if (value !== synced) {
    setSynced(value);
    setText(value);
  }

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === value) return;
    const id = setTimeout(() => onSearch(trimmed || undefined), DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [text, value, onSearch]);

  return (
    <div className="relative min-w-0 flex-1 basis-64">
      <label htmlFor="movie-search" className="sr-only">
        Film adına göre ara
      </label>
      <span
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
        aria-hidden
      >
        ⌕
      </span>
      <input
        id="movie-search"
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Film adına göre ara…"
        maxLength={100}
        autoComplete="off"
        className="w-full rounded-full border border-zinc-700 bg-zinc-900 py-2.5 pr-4 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
      />
    </div>
  );
}
