"use client";

import type { Genre, WatchProvider } from "@/types/movie";
import { countryLabel, languageLabel } from "@/lib/filters/labels";
import { EMPTY_FILTERS, hasActiveFilters, type MovieFilters } from "@/lib/filters/schema";

interface Chip {
  key: string;
  label: string;
  remove: Partial<MovieFilters>;
}

const range = (from: number | undefined, to: number | undefined, unit = "") => {
  if (from !== undefined && to !== undefined) return `${from}–${to}${unit}`;
  if (from !== undefined) return `≥ ${from}${unit}`;
  return `≤ ${to}${unit}`;
};

/** Builds one removable chip per applied filter value. Pure, exported for tests. */
export function activeFilterChips(
  f: MovieFilters,
  genres: Genre[],
  providers: WatchProvider[] = [],
): Chip[] {
  const chips: Chip[] = [];
  const providerName = (id: number) => providers.find((p) => p.id === id)?.name ?? `Platform ${id}`;

  for (const id of f.providers) {
    chips.push({
      key: `p-${id}`,
      label: providerName(id),
      remove: { providers: f.providers.filter((p) => p !== id) },
    });
  }
  const genreName = (id: number) => genres.find((g) => g.id === id)?.name ?? `Tür ${id}`;

  for (const id of f.genres) {
    chips.push({
      key: `g-${id}`,
      label: genreName(id),
      remove: { genres: f.genres.filter((g) => g !== id) },
    });
  }
  for (const c of f.countries) {
    chips.push({
      key: `c-${c}`,
      label: countryLabel(c),
      remove: { countries: f.countries.filter((x) => x !== c) },
    });
  }
  for (const l of f.languages) {
    chips.push({
      key: `l-${l}`,
      label: `Dil: ${languageLabel(l)}`,
      remove: { languages: f.languages.filter((x) => x !== l) },
    });
  }
  for (const l of f.excludeLanguages) {
    chips.push({
      key: `xl-${l}`,
      label: `${languageLabel(l)} hariç`,
      remove: { excludeLanguages: f.excludeLanguages.filter((x) => x !== l) },
    });
  }
  if (f.ratingMin !== undefined || f.ratingMax !== undefined) {
    chips.push({
      key: "rating",
      label: `Puan ${range(f.ratingMin, f.ratingMax)}`,
      remove: { ratingMin: undefined, ratingMax: undefined },
    });
  }
  if (f.yearFrom !== undefined || f.yearTo !== undefined) {
    chips.push({
      key: "year",
      label: `Yıl ${range(f.yearFrom, f.yearTo)}`,
      remove: { yearFrom: undefined, yearTo: undefined },
    });
  }
  if (f.runtimeMin !== undefined || f.runtimeMax !== undefined) {
    chips.push({
      key: "runtime",
      label: `Süre ${range(f.runtimeMin, f.runtimeMax, " dk")}`,
      remove: { runtimeMin: undefined, runtimeMax: undefined },
    });
  }
  if (f.minVotes !== undefined) {
    chips.push({ key: "votes", label: `En az ${f.minVotes} oy`, remove: { minVotes: undefined } });
  }
  return chips;
}

interface Props {
  filters: MovieFilters;
  genres: Genre[];
  providers: WatchProvider[];
  onChange: (patch: Partial<MovieFilters>) => void;
}

export function ActiveFilters({ filters, genres, providers, onChange }: Props) {
  if (!hasActiveFilters(filters)) return null;
  const chips = activeFilterChips(filters, genres, providers);

  return (
    <ul aria-label="Uygulanan filtreler" className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={() => onChange(chip.remove)}
            aria-label={`${chip.label} filtresini kaldır`}
            className="flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900 py-1 pr-2 pl-3 text-xs text-zinc-200 transition hover:border-amber-400"
          >
            {chip.label}
            <span aria-hidden className="text-zinc-500">
              ×
            </span>
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => onChange(EMPTY_FILTERS)}
          className="px-2 py-1 text-xs text-amber-400 underline-offset-2 hover:underline"
        >
          Tümünü temizle
        </button>
      </li>
    </ul>
  );
}
