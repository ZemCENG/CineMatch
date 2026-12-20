"use client";

import { useRouter } from "next/navigation";
import { useCallback, useOptimistic, useTransition } from "react";
import { serializeFilters, type MovieFilters } from "@/lib/filters/schema";

/**
 * Writes filter changes to the URL. Any change resets pagination.
 *
 * Filters apply on every click, so the hook keeps an optimistic copy: chips
 * light up at once, and a second click made before the server answers builds
 * on the first one instead of overwriting it.
 */
export function useFilterNavigation(current: MovieFilters) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [filters, setOptimistic] = useOptimistic(current);

  const navigate = useCallback(
    (patch: Partial<MovieFilters>, { replace = false } = {}) => {
      const next: MovieFilters = { ...filters, ...patch, page: 1 };
      const qs = serializeFilters(next);
      const href = qs ? `/?${qs}` : "/";
      startTransition(() => {
        setOptimistic(next);
        if (replace) router.replace(href, { scroll: false });
        else router.push(href, { scroll: false });
      });
    },
    [filters, router, setOptimistic],
  );

  return { filters, navigate, isPending };
}
