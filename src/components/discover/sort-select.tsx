"use client";

import { SORT_OPTIONS, type SortKey } from "@/lib/filters/constants";

interface Props {
  value: SortKey;
  disabled?: boolean;
  onChange: (value: SortKey) => void;
}

export function SortSelect({ value, disabled, onChange }: Props) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-400">
      <span className="whitespace-nowrap">Sırala:</span>
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-amber-400 focus:outline-none disabled:opacity-40"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
