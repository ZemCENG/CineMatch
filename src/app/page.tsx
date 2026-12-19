import { Suspense } from "react";
import {
  DiscoverControls,
  DiscoverControlsSkeleton,
} from "@/components/discover/discover-controls";
import { MovieGrid, MovieGridSkeleton } from "@/components/movie-grid";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/states";
import {
  hasActiveFilters,
  parseFilters,
  serializeFilters,
  type MovieFilters,
  type RawSearchParams,
} from "@/lib/filters/schema";
import { movieRepository } from "@/lib/movies";

export default function DiscoverPage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Film keşfet</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Ruh hâlinize göre bir kısayol seçin ya da platformunuza, türe, yıla ve puana göre
          filtreleyin. Filtreler adres çubuğunda saklanır, linki paylaşabilirsiniz.
        </p>
      </div>
      <Suspense fallback={<DiscoverSkeleton />}>
        <Discover searchParams={searchParams as Promise<RawSearchParams>} />
      </Suspense>
    </>
  );
}

function DiscoverSkeleton() {
  return (
    <div className="space-y-8">
      <DiscoverControlsSkeleton />
      <MovieGridSkeleton />
    </div>
  );
}

async function Discover({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const filters = parseFilters(await searchParams);

  // Controls and results load independently: the filter bar (cached for days)
  // appears at once while the film list streams in. A new key per filter set
  // shows the skeleton right away instead of freezing on the old results.
  return (
    <div className="space-y-8">
      <Suspense fallback={<DiscoverControlsSkeleton />}>
        <Controls filters={filters} />
      </Suspense>
      <Suspense key={serializeFilters(filters)} fallback={<MovieGridSkeleton />}>
        <Results filters={filters} />
      </Suspense>
    </div>
  );
}

async function Controls({ filters }: { filters: MovieFilters }) {
  // Both lists are optional extras: if TMDB fails here, search and results still work.
  const [genres, providers] = await Promise.all([
    movieRepository.getGenres().catch(() => []),
    movieRepository.getWatchProviders().catch(() => []),
  ]);
  return <DiscoverControls filters={filters} genres={genres} providers={providers} />;
}

async function Results({ filters }: { filters: MovieFilters }) {
  const results = filters.q
    ? await movieRepository.search(filters.q, filters.page)
    : await movieRepository.discover(filters);

  return (
    <div id="results" className="scroll-mt-24 space-y-8">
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
