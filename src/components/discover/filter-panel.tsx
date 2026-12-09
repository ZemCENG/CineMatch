"use client";

import { useState, type FormEvent } from "react";
import type { Genre } from "@/types/movie";
import { LIMITS } from "@/lib/filters/constants";
import {
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type MovieFilters,
} from "@/lib/filters/schema";

const RANGE_KEYS = [
  "ratingMin",
  "ratingMax",
  "yearFrom",
  "yearTo",
  "runtimeMin",
  "runtimeMax",
] as const;
type RangeKey = (typeof RANGE_KEYS)[number];
type Draft = Record<RangeKey, string> & { genres: number[] };

interface Props {
  filters: MovieFilters;
  genres: Genre[];
  onApply: (patch: Partial<MovieFilters>) => void;
}

const str = (v: number | undefined) => (v === undefined ? "" : String(v));

export function FilterPanel({ filters, genres, onApply }: Props) {
  const [draft, setDraft] = useState<Draft>({
    genres: filters.genres,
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

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // Round-trip through the same parser the server uses: one validation path.
    const parsed = parseFilters(
      new URLSearchParams(
        serializeFilters({
          genres: draft.genres,
          ...Object.fromEntries(
            RANGE_KEYS.map((k) => [k, draft[k] === "" ? undefined : Number(draft[k])]),
          ),
        }),
      ),
    );
    onApply({
      genres: parsed.genres,
      ...Object.fromEntries(RANGE_KEYS.map((k) => [k, parsed[k]])),
    });
  };

  const reset = () =>
    onApply({ genres: [], ...Object.fromEntries(RANGE_KEYS.map((k) => [k, undefined])) });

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
                  className={`rounded-full px-3 py-1 text-xs transition ${
                    on
                      ? "bg-amber-400 text-zinc-950"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-3">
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
  const input =
    "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none";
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
