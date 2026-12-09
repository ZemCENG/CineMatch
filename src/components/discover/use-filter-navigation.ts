"use client";

import { useRouter } from "next/navigation";
import { useCallback, useTransition } from "react";
import { serializeFilters, type MovieFilters } from "@/lib/filters/schema";

/**
 * Writes filter changes to the URL. Any change resets pagination.
 * `isPending` is true while the server renders the new results.
 */
export function useFilterNavigation(current: MovieFilters) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const navigate = useCallback(
    (patch: Partial<MovieFilters>, { replace = false } = {}) => {
      const qs = serializeFilters({ ...current, ...patch, page: 1 });
      const href = qs ? `/?${qs}` : "/";
      startTransition(() => {
        if (replace) router.replace(href, { scroll: false });
        else router.push(href, { scroll: false });
      });
    },
    [current, router],
  );

  return { navigate, isPending };
}
