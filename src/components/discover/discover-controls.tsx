"use client";

import { useId, useState } from "react";
import type { Genre, WatchProvider } from "@/types/movie";
import type { MovieFilters } from "@/lib/filters/schema";
import { ActiveFilters, activeFilterChips } from "./active-filters";
import { FilterPanel } from "./filter-panel";
import { QuickPicks } from "./quick-picks";
import { SearchBox } from "./search-box";
import { SortSelect } from "./sort-select";
import { useFilterNavigation } from "./use-filter-navigation";

interface Props {
  filters: MovieFilters;
  genres: Genre[];
  providers: WatchProvider[];
}

export function DiscoverControls({ filters: applied, genres, providers }: Props) {
  const { filters, navigate, isPending } = useFilterNavigation(applied);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const searchMode = Boolean(filters.q);
  const activeCount = activeFilterChips(filters, genres, providers).length;

  const closePanel = () => {
    setOpen(false);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section aria-label="Arama ve filtreler" className="relative space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchBox value={filters.q ?? ""} onSearch={(q) => navigate({ q }, { replace: true })} />
        {!searchMode && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
              open || activeCount > 0
                ? "border-amber-400 text-amber-300"
                : "border-zinc-700 text-zinc-200 hover:border-zinc-500"
            }`}
          >
            <FilterIcon />
            Filtreler
            {activeCount > 0 && (
              <span className="rounded-full bg-amber-400 px-1.5 text-xs font-semibold text-zinc-950">
                {activeCount}
              </span>
            )}
          </button>
        )}
        <SortSelect
          value={filters.sort}
          disabled={searchMode}
          onChange={(sort) => navigate({ sort })}
        />
        <Spinner visible={isPending} />
      </div>

      {searchMode ? (
        <p className="rounded-lg bg-zinc-900 px-4 py-3 text-sm text-zinc-400">
          Arama modundasınız. TMDB arama uç noktası filtreleri desteklemediği için filtreler ve
          sıralama devre dışı.{" "}
          <button
            type="button"
            className="text-amber-400 underline-offset-2 hover:underline"
            onClick={() => navigate({ q: undefined })}
          >
            Aramayı temizle
          </button>
        </p>
      ) : (
        <>
          {open ? (
            <FilterPanel
              id={panelId}
              filters={filters}
              genres={genres}
              providers={providers}
              onApply={(patch) => navigate(patch)}
              onClose={closePanel}
            />
          ) : (
            <QuickPicks filters={filters} onApply={(patch) => navigate(patch)} />
          )}
          <ActiveFilters
            filters={filters}
            genres={genres}
            providers={providers}
            onChange={(patch) => navigate(patch)}
          />
        </>
      )}
    </section>
  );
}

function Spinner({ visible }: { visible: boolean }) {
  return (
    <span
      role="status"
      // Absolutely placed so showing it never shifts the layout.
      className={`pointer-events-none absolute -top-7 right-0 flex items-center gap-2 text-xs text-amber-400 transition-opacity ${visible ? "opacity-100" : "opacity-0"}`}
    >
      <span
        className="size-3.5 animate-spin rounded-full border-2 border-amber-400 border-t-transparent"
        aria-hidden
      />
      <span>{visible ? "Yükleniyor…" : ""}</span>
    </span>
  );
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
      <path
        d="M3 5h14M6 10h8M9 15h2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DiscoverControlsSkeleton() {
  return (
    <div className="space-y-4" aria-hidden>
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-10 min-w-0 flex-1 basis-64 animate-pulse rounded-full bg-zinc-900" />
        <div className="h-10 w-28 animate-pulse rounded-full bg-zinc-900" />
        <div className="h-10 w-40 animate-pulse rounded-full bg-zinc-900" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-9 w-28 shrink-0 animate-pulse rounded-full bg-zinc-900" />
        ))}
      </div>
    </div>
  );
}
