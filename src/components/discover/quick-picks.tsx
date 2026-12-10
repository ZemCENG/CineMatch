"use client";

import { QUICK_PICKS } from "@/lib/filters/constants";
import { isQuickPickActive, quickPickPatch } from "@/lib/filters/quick-picks";
import { EMPTY_FILTERS, serializeFilters, type MovieFilters } from "@/lib/filters/schema";

interface Props {
  filters: MovieFilters;
  onApply: (patch: Partial<MovieFilters>) => void;
}

/**
 * Mood shortcuts and "surprise me". Most people don't want to tune ten
 * filters; one tap should already give a good list.
 */
export function QuickPicks({ filters, onApply }: Props) {
  const randomHref = `/random?${serializeFilters({ ...filters, q: undefined, page: 1 })}`;

  return (
    <section aria-labelledby="quick-picks-heading" className="space-y-2">
      <h2 id="quick-picks-heading" className="text-sm font-medium text-zinc-300">
        Ne izlemek istersin?
      </h2>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        {/* A plain link: the route handler redirects, nothing to prefetch. */}
        <a
          href={randomHref}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-2 text-sm font-medium text-zinc-950 transition hover:bg-white"
        >
          <span aria-hidden>🎲</span>
          Şansıma bir film
        </a>
        {QUICK_PICKS.map((pick) => {
          const on = isQuickPickActive(pick, filters);
          return (
            <button
              key={pick.id}
              type="button"
              aria-pressed={on}
              onClick={() =>
                onApply(
                  on
                    ? { ...EMPTY_FILTERS, providers: filters.providers, sort: undefined }
                    : quickPickPatch(pick, filters),
                )
              }
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm transition ${
                on
                  ? "bg-amber-400 font-medium text-zinc-950"
                  : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-amber-400"
              }`}
            >
              <span aria-hidden>{pick.emoji}</span>
              {pick.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
