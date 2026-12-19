"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import type { Genre, WatchProvider } from "@/types/movie";
import { tmdbImageSrc } from "@/lib/tmdb/images";
import {
  COUNTRY_OPTIONS,
  DEFAULT_MIN_VOTES,
  LANGUAGE_OPTIONS,
  LIMITS,
  RANGE_PRESETS,
  REGION_PRESETS,
  VOTE_LIMITS,
  type RangeKind,
  type RegionPreset,
} from "@/lib/filters/constants";
import { countryLabel, languageLabel } from "@/lib/filters/labels";
import {
  cycleLanguage,
  isRangePresetActive,
  toggleInArray,
  toggleRangePreset,
} from "@/lib/filters/range-presets";
import {
  EMPTY_FILTERS,
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type MovieFilters,
} from "@/lib/filters/schema";

interface Props {
  id: string;
  filters: MovieFilters;
  genres: Genre[];
  providers: WatchProvider[];
  onApply: (patch: Partial<MovieFilters>) => void;
  onClose: () => void;
}

/**
 * Every chip applies on click: no "Apply" button to forget. Only the exact
 * number fields under "Gelişmiş" wait for a submit, because typing "2" on
 * the way to "2015" should not load a page.
 */
export function FilterPanel({ id, filters, genres, providers, onApply, onClose }: Props) {
  const regionActive =
    filters.countries.length > 0 ||
    filters.languages.length > 0 ||
    filters.excludeLanguages.length > 0;

  return (
    <div
      id={id}
      className="rounded-2xl border border-zinc-800 bg-zinc-900/70 shadow-xl shadow-black/20"
    >
      <div className="space-y-6 p-4 sm:p-5">
        {providers.length > 0 && (
          <Section title="Platformlarım" hint="Sadece bu platformlarda abonelikle izlenebilenler.">
            {providers.map((p) => (
              <ProviderChip
                key={p.id}
                provider={p}
                on={filters.providers.includes(p.id)}
                onClick={() => onApply({ providers: toggleInArray(filters.providers, p.id) })}
              />
            ))}
          </Section>
        )}

        {genres.length > 0 && (
          <Section title="Türler" hint="Birden fazla seçerseniz hepsini içeren filmler gelir.">
            {genres.map((g) => (
              <Chip
                key={g.id}
                on={filters.genres.includes(g.id)}
                onClick={() => onApply({ genres: toggleInArray(filters.genres, g.id) })}
              >
                {g.name}
              </Chip>
            ))}
          </Section>
        )}

        <div className="flex flex-wrap gap-x-10 gap-y-6">
          <RangePresets kind="rating" title="Puan" filters={filters} onApply={onApply} />
          <RangePresets kind="year" title="Dönem" filters={filters} onApply={onApply} />
          <RangePresets kind="runtime" title="Süre" filters={filters} onApply={onApply} />
        </div>

        <Disclosure title="Ülke ve dil" badge={regionActive} defaultOpen={regionActive}>
          <RegionFilters filters={filters} onApply={onApply} />
        </Disclosure>

        <Disclosure title="Gelişmiş: tam aralık ve oy sayısı" badge={hasExactValues(filters)}>
          <ExactRanges
            key={serializeFilters(exactValues(filters))}
            filters={filters}
            onApply={onApply}
          />
        </Disclosure>
      </div>

      {/* Sticky on small screens, so closing never needs a long scroll. */}
      <div className="sticky bottom-0 flex items-center justify-between gap-3 rounded-b-2xl border-t border-zinc-800 bg-zinc-900/95 px-4 py-3 backdrop-blur sm:px-5">
        {hasActiveFilters(filters) ? (
          <button
            type="button"
            onClick={() => onApply(EMPTY_FILTERS)}
            className="text-sm text-zinc-400 underline-offset-2 hover:text-zinc-100 hover:underline"
          >
            Tümünü temizle
          </button>
        ) : (
          <span className="text-xs text-zinc-500">Seçimler anında uygulanır.</span>
        )}
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
        >
          Sonuçları göster
        </button>
      </div>
    </div>
  );
}

function RangePresets({
  kind,
  title,
  filters,
  onApply,
}: {
  kind: RangeKind;
  title: string;
  filters: MovieFilters;
  onApply: (patch: Partial<MovieFilters>) => void;
}) {
  return (
    <Section title={title}>
      {RANGE_PRESETS[kind].map((p) => (
        <Chip
          key={p.id}
          on={isRangePresetActive(kind, p, filters)}
          onClick={() => onApply(toggleRangePreset(kind, p, filters))}
        >
          {p.label}
        </Chip>
      ))}
    </Section>
  );
}

function RegionFilters({
  filters,
  onApply,
}: {
  filters: MovieFilters;
  onApply: (patch: Partial<MovieFilters>) => void;
}) {
  // Codes from a shared link may not be in the curated lists: show them too.
  const countryCodes = withExtra(COUNTRY_OPTIONS, filters.countries);
  const languageCodes = withExtra(LANGUAGE_OPTIONS, [
    ...filters.languages,
    ...filters.excludeLanguages,
  ]);

  return (
    <div className="space-y-5">
      <Section title="Hızlı seçim">
        {REGION_PRESETS.map((p) => {
          const on = isPresetActive(p, filters);
          return (
            <Chip key={p.id} on={on} onClick={() => onApply(on ? NO_REGION : presetPatch(p))}>
              {p.label}
            </Chip>
          );
        })}
      </Section>

      <Section title="Yapım ülkesi">
        {countryCodes.map((code) => (
          <Chip
            key={code}
            on={filters.countries.includes(code)}
            onClick={() => onApply({ countries: toggleInArray(filters.countries, code) })}
          >
            {countryLabel(code)}
          </Chip>
        ))}
      </Section>

      <Section
        title="Orijinal dil"
        hint="Bir kez dokunun: dahil. İki kez: hariç tut. Üç kez: kaldır."
      >
        {languageCodes.map((code) => {
          const state = filters.languages.includes(code)
            ? "on"
            : filters.excludeLanguages.includes(code)
              ? "excluded"
              : "off";
          const label = languageLabel(code);
          return (
            <button
              key={code}
              type="button"
              onClick={() => onApply(cycleLanguage(filters, code))}
              aria-label={
                state === "on"
                  ? `${label}: dahil`
                  : state === "excluded"
                    ? `${label}: hariç`
                    : label
              }
              className={chipClass(state)}
            >
              {state === "excluded" ? `− ${label}` : label}
            </button>
          );
        })}
      </Section>
    </div>
  );
}

const EXACT_KEYS = [
  "ratingMin",
  "ratingMax",
  "yearFrom",
  "yearTo",
  "runtimeMin",
  "runtimeMax",
  "minVotes",
] as const;
type ExactKey = (typeof EXACT_KEYS)[number];

const exactValues = (f: MovieFilters): Partial<MovieFilters> =>
  Object.fromEntries(EXACT_KEYS.map((k) => [k, f[k]]));

/** True when a value is set that no preset chip shows. */
const hasExactValues = (f: MovieFilters) => {
  if (f.minVotes !== undefined) return true;
  const kinds: [RangeKind, number | undefined, number | undefined][] = [
    ["rating", f.ratingMin, f.ratingMax],
    ["year", f.yearFrom, f.yearTo],
    ["runtime", f.runtimeMin, f.runtimeMax],
  ];
  return kinds.some(
    ([kind, min, max]) =>
      (min !== undefined || max !== undefined) &&
      !RANGE_PRESETS[kind].some((p) => isRangePresetActive(kind, p, f)),
  );
};

const str = (v: number | undefined) => (v === undefined ? "" : String(v));

function ExactRanges({
  filters,
  onApply,
}: {
  filters: MovieFilters;
  onApply: (patch: Partial<MovieFilters>) => void;
}) {
  const [draft, setDraft] = useState<Record<ExactKey, string>>(
    () =>
      Object.fromEntries(EXACT_KEYS.map((k) => [k, str(filters[k])])) as Record<ExactKey, string>,
  );
  const field = (key: ExactKey) => ({
    value: draft[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setDraft((d) => ({ ...d, [key]: e.target.value })),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Round-trip through the same parser the server uses: one validation path.
    const parsed = parseFilters(
      new URLSearchParams(
        serializeFilters(
          Object.fromEntries(
            EXACT_KEYS.map((k) => [k, draft[k] === "" ? undefined : Number(draft[k])]),
          ),
        ),
      ),
    );
    onApply(exactValues(parsed));
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Range
          legend="Puan (0–10)"
          min={LIMITS.rating.min}
          max={LIMITS.rating.max}
          step={0.5}
          from={{ ...field("ratingMin"), label: "En az puan" }}
          to={{ ...field("ratingMax"), label: "En çok puan" }}
        />
        <Range
          legend="Yayın yılı"
          min={LIMITS.year.min}
          max={LIMITS.year.max}
          from={{ ...field("yearFrom"), label: "Başlangıç yılı" }}
          to={{ ...field("yearTo"), label: "Bitiş yılı" }}
        />
        <Range
          legend="Süre (dakika)"
          min={LIMITS.runtime.min}
          max={LIMITS.runtime.max}
          step={5}
          from={{ ...field("runtimeMin"), label: "En kısa süre" }}
          to={{ ...field("runtimeMax"), label: "En uzun süre" }}
        />
        <fieldset>
          <legend className={legendClass}>En az oy sayısı</legend>
          <input
            type="number"
            inputMode="numeric"
            aria-label="En az oy sayısı"
            aria-describedby="min-votes-hint"
            placeholder={String(DEFAULT_MIN_VOTES)}
            min={VOTE_LIMITS.min}
            max={VOTE_LIMITS.max}
            step={10}
            {...field("minVotes")}
            className={inputClass}
          />
          <p id="min-votes-hint" className="mt-1 text-xs text-zinc-500">
            Boşsa {DEFAULT_MIN_VOTES}. Az bilinen filmler için 0 yazın.
          </p>
        </fieldset>
      </div>
      <button
        type="submit"
        className="rounded-full border border-amber-400 px-5 py-2 text-sm font-semibold text-amber-400 transition hover:bg-amber-400 hover:text-zinc-950"
      >
        Aralıkları uygula
      </button>
    </form>
  );
}

const NO_REGION: Partial<MovieFilters> = { countries: [], languages: [], excludeLanguages: [] };

/** Fields that a region preset replaces. */
const presetPatch = (p: RegionPreset): Partial<MovieFilters> => ({
  countries: [...p.countries],
  languages: [...p.languages],
  excludeLanguages: [...p.excludeLanguages],
});

const sameSet = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((x) => b.includes(x));

const isPresetActive = (p: RegionPreset, f: MovieFilters) =>
  (f.countries.length > 0 || f.languages.length > 0 || f.excludeLanguages.length > 0) &&
  sameSet(p.countries, f.countries) &&
  sameSet(p.languages, f.languages) &&
  sameSet(p.excludeLanguages, f.excludeLanguages);

function withExtra(options: readonly string[], selected: readonly string[]): string[] {
  return [...options, ...selected.filter((c) => !options.includes(c))];
}

const legendClass = "mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase";

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none";

function chipClass(state: "on" | "off" | "excluded") {
  const base =
    "rounded-full px-3 py-1.5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";
  if (state === "on") return `${base} bg-amber-400 font-medium text-zinc-950`;
  if (state === "excluded")
    return `${base} bg-red-500/15 text-red-300 line-through ring-1 ring-red-500/40`;
  return `${base} bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-zinc-100`;
}

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={chipClass(on ? "on" : "off")}
    >
      {children}
    </button>
  );
}

function ProviderChip({
  provider,
  on,
  onClick,
}: {
  provider: WatchProvider;
  on: boolean;
  onClick: () => void;
}) {
  const logo = tmdbImageSrc(provider.logoPath);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
        on
          ? "bg-amber-400 font-medium text-zinc-950"
          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
      }`}
    >
      {logo ? (
        <Image src={logo} alt="" width={24} height={24} className="rounded-full" />
      ) : (
        <span className="size-6 rounded-full bg-zinc-700" aria-hidden />
      )}
      {provider.name}
    </button>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className={legendClass}>{title}</legend>
      {hint && <p className="-mt-1 mb-2 text-xs text-zinc-500">{hint}</p>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function Disclosure({
  title,
  badge,
  defaultOpen,
  children,
}: {
  title: string;
  badge?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="group rounded-xl border border-zinc-800" open={defaultOpen || undefined}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-200 hover:bg-zinc-800/50 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          {title}
          {badge && <span className="size-2 rounded-full bg-amber-400" aria-label="seçili" />}
        </span>
        <span className="text-zinc-500 transition group-open:rotate-180" aria-hidden>
          ▾
        </span>
      </summary>
      <div className="border-t border-zinc-800 px-4 py-4">{children}</div>
    </details>
  );
}

interface RangeInput {
  value: string;
  label: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function Range({
  legend,
  min,
  max,
  step = 1,
  from,
  to,
}: {
  legend: string;
  min: number;
  max: number;
  step?: number;
  from: RangeInput;
  to: RangeInput;
}) {
  return (
    <fieldset>
      <legend className={legendClass}>{legend}</legend>
      <div className="flex items-center gap-2">
        <RangeField input={from} placeholder={min} min={min} max={max} step={step} />
        <span className="text-zinc-600">–</span>
        <RangeField input={to} placeholder={max} min={min} max={max} step={step} />
      </div>
    </fieldset>
  );
}

function RangeField({
  input,
  placeholder,
  min,
  max,
  step,
}: {
  input: RangeInput;
  placeholder: number;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <input
      type="number"
      inputMode="decimal"
      aria-label={input.label}
      placeholder={String(placeholder)}
      min={min}
      max={max}
      step={step}
      value={input.value}
      onChange={input.onChange}
      className={inputClass}
    />
  );
}
