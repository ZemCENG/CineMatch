"use client";

import type { Genre, WatchProvider } from "@/types/movie";
import { type MovieFilters, serializeFilters } from "@/lib/filters/schema";
import { ActiveFilters } from "./active-filters";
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

export function DiscoverControls({ filters, genres, providers }: Props) {
  const { navigate, isPending } = useFilterNavigation(filters);
  const searchMode = Boolean(filters.q);
  // Remount the panel when the applied filters change (e.g. back button),
  // so its draft state always starts from the URL.
  const panelKey = serializeFilters({ ...filters, q: undefined, sort: undefined, page: 1 });

  return (
    <section aria-label="Arama ve filtreler" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBox value={filters.q ?? ""} onSearch={(q) => navigate({ q }, { replace: true })} />
        <SortSelect
          value={filters.sort}
          disabled={searchMode}
          onChange={(sort) => navigate({ sort })}
        />
        <span
          className={`text-xs text-amber-400 transition-opacity ${isPending ? "opacity-100" : "opacity-0"}`}
          aria-live="polite"
        >
          {isPending ? "Yükleniyor…" : ""}
        </span>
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
          <QuickPicks filters={filters} onApply={(patch) => navigate(patch)} />
          <FilterPanel
            key={panelKey}
            filters={filters}
            genres={genres}
            providers={providers}
            onApply={(patch) => navigate(patch)}
          />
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
