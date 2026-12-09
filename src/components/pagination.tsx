import Link from "next/link";
import { serializeFilters, type MovieFilters } from "@/lib/filters/schema";

interface Props {
  filters: MovieFilters;
  totalPages: number;
}

export function Pagination({ filters, totalPages }: Props) {
  if (totalPages <= 1) return null;
  const page = filters.page;
  const href = (p: number) => {
    const qs = serializeFilters({ ...filters, page: p });
    return qs ? `/?${qs}` : "/";
  };
  const linkClass =
    "rounded-full border border-zinc-700 px-4 py-2 text-sm text-zinc-200 transition hover:border-amber-400 hover:text-amber-400";
  const disabledClass = "rounded-full border border-zinc-800 px-4 py-2 text-sm text-zinc-600";

  return (
    <nav aria-label="Sayfalama" className="mt-10 flex items-center justify-center gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className={linkClass} rel="prev">
          ← Önceki
        </Link>
      ) : (
        <span className={disabledClass}>← Önceki</span>
      )}
      <span className="text-sm text-zinc-400">
        Sayfa <strong className="text-zinc-100">{page}</strong> / {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={href(page + 1)} className={linkClass} rel="next">
          Sonraki →
        </Link>
      ) : (
        <span className={disabledClass}>Sonraki →</span>
      )}
    </nav>
  );
}
