"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import type { Genre, WatchProvider } from "@/types/movie";
import { tmdbImageUrl } from "@/lib/tmdb/images";
import {
  COUNTRY_OPTIONS,
  DEFAULT_MIN_VOTES,
  LANGUAGE_OPTIONS,
  LIMITS,
  REGION_PRESETS,
  VOTE_LIMITS,
  type RegionPreset,
} from "@/lib/filters/constants";
import { countryLabel, languageLabel } from "@/lib/filters/labels";
import {
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  EMPTY_FILTERS,
  type MovieFilters,
} from "@/lib/filters/schema";

const RANGE_KEYS = [
  "ratingMin",
  "ratingMax",
  "yearFrom",
  "yearTo",
  "runtimeMin",
  "runtimeMax",
  "minVotes",
] as const;
type RangeKey = (typeof RANGE_KEYS)[number];
type Draft = Record<RangeKey, string> & {
  genres: number[];
  countries: string[];
  languages: string[];
  excludeLanguages: string[];
  providers: number[];
};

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
  sameSet(p.countries, f.countries) &&
  sameSet(p.languages, f.languages) &&
  sameSet(p.excludeLanguages, f.excludeLanguages);

interface Props {
  filters: MovieFilters;
  genres: Genre[];
  providers: WatchProvider[];
  onApply: (patch: Partial<MovieFilters>) => void;
}

const str = (v: number | undefined) => (v === undefined ? "" : String(v));

export function FilterPanel({ filters, genres, providers, onApply }: Props) {
  const [draft, setDraft] = useState<Draft>({
    genres: filters.genres,
    countries: filters.countries,
    languages: filters.languages,
    excludeLanguages: filters.excludeLanguages,
    providers: filters.providers,
    minVotes: str(filters.minVotes),
    ratingMin: str(filters.ratingMin),
    ratingMax: str(filters.ratingMax),
    yearFrom: str(filters.yearFrom),
    yearTo: str(filters.yearTo),
    runtimeMin: str(filters.runtimeMin),
    runtimeMax: str(filters.runtimeMax),
  });
  const active = hasActiveFilters(filters);

  const setField = (key: RangeKey) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft((d) => ({ ...d, [key]: e.target.value }));

  const toggleGenre = (id: number) =>
    setDraft((d) => ({
      ...d,
      genres: d.genres.includes(id) ? d.genres.filter((g) => g !== id) : [...d.genres, id],
    }));

  const toggleProvider = (id: number) =>
    setDraft((d) => ({
      ...d,
      providers: d.providers.includes(id)
        ? d.providers.filter((p) => p !== id)
        : [...d.providers, id],
    }));

  const toggleCountry = (code: string) =>
    setDraft((d) => ({
      ...d,
      countries: d.countries.includes(code)
        ? d.countries.filter((c) => c !== code)
        : [...d.countries, code],
    }));

  /** Language chips cycle: off → include → exclude → off. */
  const cycleLanguage = (code: string) =>
    setDraft((d) => {
      const without = (list: string[]) => list.filter((l) => l !== code);
      if (d.languages.includes(code)) {
        return {
          ...d,
          languages: without(d.languages),
          excludeLanguages: [...d.excludeLanguages, code],
        };
      }
      if (d.excludeLanguages.includes(code)) {
        return { ...d, excludeLanguages: without(d.excludeLanguages) };
      }
      return { ...d, languages: [...d.languages, code] };
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Round-trip through the same parser the server uses: one validation path.
    const parsed = parseFilters(
      new URLSearchParams(
        serializeFilters({
          genres: draft.genres,
          countries: draft.countries,
          languages: draft.languages,
          excludeLanguages: draft.excludeLanguages,
          providers: draft.providers,
          ...Object.fromEntries(
            RANGE_KEYS.map((k) => [k, draft[k] === "" ? undefined : Number(draft[k])]),
          ),
        }),
      ),
    );
    onApply({
      genres: parsed.genres,
      countries: parsed.countries,
      languages: parsed.languages,
      excludeLanguages: parsed.excludeLanguages,
      providers: parsed.providers,
      ...Object.fromEntries(RANGE_KEYS.map((k) => [k, parsed[k]])),
    });
  };

  const reset = () => onApply(EMPTY_FILTERS);

  // Codes from a shared link may not be in the curated lists: show them too.
  const countryCodes = withExtra(COUNTRY_OPTIONS, draft.countries);
  const languageCodes = withExtra(LANGUAGE_OPTIONS, [
    ...draft.languages,
    ...draft.excludeLanguages,
  ]);

  return (
    <details
      className="group rounded-xl border border-zinc-800 bg-zinc-900/60"
      open={active || undefined}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-zinc-200">
        <span>
          Filtreler
          {active && (
            <span className="ml-2 rounded-full bg-amber-400 px-2 py-0.5 text-xs text-zinc-950">
              aktif
            </span>
          )}
        </span>
        <span className="text-zinc-500 transition group-open:rotate-180" aria-hidden>
          ▾
        </span>
      </summary>

      <form onSubmit={submit} className="space-y-5 border-t border-zinc-800 px-4 py-4">
        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            Hızlı seçim
          </legend>
          <div className="flex flex-wrap gap-2">
            {REGION_PRESETS.map((p) => {
              const on = isPresetActive(p, filters) && hasRegion(filters);
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onApply(on ? NO_REGION : presetPatch(p))}
                  className={chipClass(on ? "on" : "off")}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </fieldset>
        {providers.length > 0 && (
          <fieldset>
            <legend className="mb-1 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
              Platformlarım
            </legend>
            <p className="mb-2 text-xs text-zinc-500">
              Sadece seçtiğiniz platformlarda abonelikle izlenebilen filmler gösterilir.
            </p>
            <div className="flex flex-wrap gap-2">
              {providers.map((p) => {
                const on = draft.providers.includes(p.id);
                const logo = tmdbImageUrl(p.logoPath, "w92");
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleProvider(p.id)}
                    className={`flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-xs transition ${
                      on
                        ? "bg-amber-400 text-zinc-950"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    }`}
                  >
                    {logo ? (
                      <Image src={logo} alt="" width={22} height={22} className="rounded-full" />
                    ) : (
                      <span className="size-[22px] rounded-full bg-zinc-700" aria-hidden />
                    )}
                    {p.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            Türler
          </legend>
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => {
              const on = draft.genres.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleGenre(g.id)}
                  className={chipClass(on ? "on" : "off")}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            Yapım ülkesi
          </legend>
          <div className="flex flex-wrap gap-2">
            {countryCodes.map((code) => {
              const on = draft.countries.includes(code);
              return (
                <button
                  key={code}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleCountry(code)}
                  className={chipClass(on ? "on" : "off")}
                >
                  {countryLabel(code)}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            Orijinal dil
          </legend>
          <p className="mb-2 text-xs text-zinc-500">
            Bir kez tıklayınca dahil edilir, ikinci tıklamada hariç tutulur, üçüncüde kaldırılır.
          </p>
          <div className="flex flex-wrap gap-2">
            {languageCodes.map((code) => {
              const state = draft.languages.includes(code)
                ? "on"
                : draft.excludeLanguages.includes(code)
                  ? "excluded"
                  : "off";
              const label = languageLabel(code);
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => cycleLanguage(code)}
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
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Range
            legend="Puan (0–10)"
            min={LIMITS.rating.min}
            max={LIMITS.rating.max}
            step={0.5}
            from={{ value: draft.ratingMin, onChange: setField("ratingMin"), label: "En az puan" }}
            to={{ value: draft.ratingMax, onChange: setField("ratingMax"), label: "En çok puan" }}
          />
          <Range
            legend="Yayın yılı"
            min={LIMITS.year.min}
            max={LIMITS.year.max}
            from={{
              value: draft.yearFrom,
              onChange: setField("yearFrom"),
              label: "Başlangıç yılı",
            }}
            to={{ value: draft.yearTo, onChange: setField("yearTo"), label: "Bitiş yılı" }}
          />
          <Range
            legend="Süre (dakika)"
            min={LIMITS.runtime.min}
            max={LIMITS.runtime.max}
            step={5}
            from={{
              value: draft.runtimeMin,
              onChange: setField("runtimeMin"),
              label: "En kısa süre",
            }}
            to={{
              value: draft.runtimeMax,
              onChange: setField("runtimeMax"),
              label: "En uzun süre",
            }}
          />
          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
              En az oy sayısı
            </legend>
            <input
              type="number"
              inputMode="numeric"
              aria-label="En az oy sayısı"
              aria-describedby="min-votes-hint"
              placeholder={String(DEFAULT_MIN_VOTES)}
              min={VOTE_LIMITS.min}
              max={VOTE_LIMITS.max}
              step={10}
              value={draft.minVotes}
              onChange={setField("minVotes")}
              className={inputClass}
            />
            <p id="min-votes-hint" className="mt-1 text-xs text-zinc-500">
              Boşsa {DEFAULT_MIN_VOTES}. Az bilinen filmler için 0 yazın.
            </p>
          </fieldset>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
          >
            Uygula
          </button>
          {active && (
            <button
              type="button"
              onClick={reset}
              className="rounded-full border border-zinc-700 px-5 py-2 text-sm text-zinc-300 hover:border-zinc-500"
            >
              Filtreleri temizle
            </button>
          )}
        </div>
      </form>
    </details>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none";

function chipClass(state: "on" | "off" | "excluded") {
  const base = "rounded-full px-3 py-1 text-xs transition";
  if (state === "on") return `${base} bg-amber-400 text-zinc-950`;
  if (state === "excluded")
    return `${base} bg-red-500/20 text-red-300 line-through ring-1 ring-red-500/40`;
  return `${base} bg-zinc-800 text-zinc-300 hover:bg-zinc-700`;
}

function withExtra(options: readonly string[], selected: readonly string[]): string[] {
  return [...options, ...selected.filter((c) => !options.includes(c))];
}

const hasRegion = (f: MovieFilters) =>
  f.countries.length > 0 || f.languages.length > 0 || f.excludeLanguages.length > 0;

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
  const input = inputClass;
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
        {legend}
      </legend>
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          aria-label={from.label}
          placeholder={String(min)}
          min={min}
          max={max}
          step={step}
          value={from.value}
          onChange={from.onChange}
          className={input}
        />
        <span className="text-zinc-600">–</span>
        <input
          type="number"
          inputMode="decimal"
          aria-label={to.label}
          placeholder={String(max)}
          min={min}
          max={max}
          step={step}
          value={to.value}
          onChange={to.onChange}
          className={input}
        />
      </div>
    </fieldset>
  );
}
