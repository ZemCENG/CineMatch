import { Suspense } from "react";
import { DiscoverControls } from "@/components/discover/discover-controls";
import { MovieGrid, MovieGridSkeleton } from "@/components/movie-grid";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/states";
import { hasActiveFilters, parseFilters, type RawSearchParams } from "@/lib/filters/schema";
import { movieRepository } from "@/lib/movies";

export default function DiscoverPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Film keşfet</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Ruh hâlinize göre bir kısayol seçin ya da platformunuza, türe, ülkeye, yıla ve puana göre
          filtreleyin. Filtreler adres çubuğunda saklanır, linki paylaşabilirsiniz.
        </p>
      </div>
      <Suspense fallback={<MovieGridSkeleton />}>
        <DiscoverResults searchParams={searchParams as Promise<RawSearchParams>} />
      </Suspense>
    </>
  );
}

async function DiscoverResults({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);

  const [genres, providers, results] = await Promise.all([
    movieRepository.getGenres(),
    // Optional extra: if TMDB's provider list fails, the page still works.
    movieRepository.getWatchProviders().catch(() => []),
    filters.q ? movieRepository.search(filters.q, filters.page) : movieRepository.discover(filters),
  ]);

  return (
    <div className="space-y-8">
      <DiscoverControls filters={filters} genres={genres} providers={providers} />

      <p className="text-sm text-zinc-400" aria-live="polite">
        {filters.q ? (
          <>
            “<span className="text-zinc-100">{filters.q}</span>” için{" "}
          </>
        ) : null}
        {results.totalResults.toLocaleString("tr-TR")} film bulundu
      </p>

      {results.results.length > 0 ? (
        <>
          <MovieGrid movies={results.results} />
          <Pagination filters={filters} totalPages={results.totalPages} />
        </>
      ) : (
        <EmptyState title="Bu kriterlere uyan film bulunamadı">
          {hasActiveFilters(filters) || filters.q
            ? "Filtreleri genişletmeyi ya da farklı bir arama yapmayı deneyin."
            : null}
        </EmptyState>
      )}
    </div>
  );
}
