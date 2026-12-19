import Link from "next/link";
import type { MovieSummary } from "@/types/movie";
import { LibraryToggle } from "./library-toggle";
import { MoviePoster } from "./movie-poster";
import { RatingBadge } from "./rating-badge";

export function MovieCard({ movie, eager }: { movie: MovieSummary; eager?: boolean }) {
  const snapshot = {
    id: movie.id,
    title: movie.title,
    posterPath: movie.posterPath,
    year: movie.year,
    rating: movie.rating,
  };

  return (
    <article className="group relative">
      <Link
        href={`/movie/${movie.id}`}
        className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        <MoviePoster
          path={movie.posterPath}
          title={movie.title}
          eager={eager}
          className="shadow-lg shadow-black/30 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-amber-400/10 group-hover:brightness-110 group-hover:ring-2 group-hover:ring-amber-400/60 motion-reduce:group-hover:translate-y-0"
        />
        <h3 className="mt-2 line-clamp-1 text-sm font-medium text-zinc-100">{movie.title}</h3>
      </Link>
      <div className="mt-1 flex items-center justify-between text-xs text-zinc-400">
        <span>{movie.year ?? "—"}</span>
        <RatingBadge rating={movie.rating} />
      </div>
      <div className="absolute top-2 right-2 flex flex-col gap-1.5">
        <LibraryToggle list="favorites" movie={snapshot} />
        <LibraryToggle list="watchlist" movie={snapshot} />
      </div>
    </article>
  );
}
