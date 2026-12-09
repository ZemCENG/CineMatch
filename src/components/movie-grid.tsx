import type { MovieSummary } from "@/types/movie";
import { MovieCard } from "./movie-card";

export function MovieGrid({ movies }: { movies: MovieSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {movies.map((movie, i) => (
        <li key={movie.id}>
          <MovieCard movie={movie} priority={i < 5} />
        </li>
      ))}
    </ul>
  );
}

export function MovieGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <ul
      className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
      aria-busy="true"
      aria-label="Filmler yükleniyor"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="animate-pulse">
          <div className="aspect-[2/3] rounded-lg bg-zinc-800" />
          <div className="mt-2 h-4 w-3/4 rounded bg-zinc-800" />
          <div className="mt-1 h-3 w-1/3 rounded bg-zinc-800" />
        </li>
      ))}
    </ul>
  );
}
