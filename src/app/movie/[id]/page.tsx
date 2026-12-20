import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LibraryToggle } from "@/components/library-toggle";
import { MovieGrid } from "@/components/movie-grid";
import { TrailerButton } from "@/components/movie/trailer-button";
import { WhereToWatch } from "@/components/movie/where-to-watch";
import { MoviePoster } from "@/components/movie-poster";
import { RatingBadge } from "@/components/rating-badge";
import { tmdbImageSrc, tmdbImageUrl } from "@/lib/tmdb/images";
import { movieRepository } from "@/lib/movies";
import { providerLink } from "@/lib/watch/provider-links";
import type { MovieDetails } from "@/types/movie";

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function generateMetadata({ params }: PageProps<"/movie/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const movie = id ? await movieRepository.getDetails(id) : null;
  if (!movie) return { title: "Film bulunamadı" };
  return {
    title: movie.year ? `${movie.title} (${movie.year})` : movie.title,
    description: movie.overview.slice(0, 160),
    openGraph: {
      images: movie.backdropPath ? [tmdbImageUrl(movie.backdropPath, "w1280")!] : undefined,
    },
  };
}

export default function MoviePage({ params }: PageProps<"/movie/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <MovieDetail params={params} />
    </Suspense>
  );
}

/** The main call to action: the first subscription service that has the film. */
function firstStreamLink(movie: MovieDetails) {
  const provider = movie.watch?.stream[0];
  if (!provider) return null;
  const link = providerLink(provider.name, movie.title, movie.watch?.link ?? null);
  return link ? { name: provider.name, href: link.href } : null;
}

function formatRuntime(min: number | null) {
  if (!min) return null;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} sa ${m} dk` : `${m} dk`;
}

async function MovieDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = parseId((await params).id);
  if (!id) notFound();
  const movie = await movieRepository.getDetails(id);
  if (!movie) notFound();

  const backdrop = tmdbImageSrc(movie.backdropPath);
  const snapshot = {
    id: movie.id,
    title: movie.title,
    posterPath: movie.posterPath,
    year: movie.year,
    rating: movie.rating,
  };
  const watchNow = firstStreamLink(movie);
  const facts = [
    movie.year?.toString(),
    formatRuntime(movie.runtime),
    movie.genres.map((g) => g.name).join(", "),
  ].filter(Boolean);

  return (
    <article className="space-y-12">
      <section className="relative -mx-4 overflow-hidden sm:-mx-6 sm:rounded-2xl">
        {backdrop && (
          <Image
            src={backdrop}
            alt=""
            fill
            loading="eager"
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
        <div className="relative flex flex-col gap-8 px-4 py-10 sm:flex-row sm:px-8 sm:py-14">
          <MoviePoster
            path={movie.posterPath}
            title={movie.title}
            sizes="(max-width: 640px) 60vw, 300px"
            preload
            className="w-48 shrink-0 self-start shadow-2xl sm:w-64"
          />
          <div className="max-w-2xl space-y-4">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{movie.title}</h1>
            {movie.tagline && <p className="text-zinc-400 italic">{movie.tagline}</p>}
            <p className="text-sm text-zinc-300">{facts.join(" · ")}</p>
            <RatingBadge rating={movie.rating} voteCount={movie.voteCount} />
            {movie.directors.length > 0 && (
              <p className="text-sm text-zinc-300">
                <span className="text-zinc-500">Yönetmen: </span>
                {movie.directors.map((d) => d.name).join(", ")}
              </p>
            )}
            <p className="leading-relaxed text-zinc-200">
              {movie.overview || "Açıklama bulunmuyor."}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {watchNow && (
                <a
                  href={watchNow.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
                >
                  <span aria-hidden>▶</span> İzle: {watchNow.name}
                  <span className="sr-only">(yeni sekmede açılır)</span>
                </a>
              )}
              {movie.trailerYoutubeKey && (
                <TrailerButton youtubeKey={movie.trailerYoutubeKey} title={movie.title} />
              )}
              <LibraryToggle list="favorites" movie={snapshot} variant="full" />
              <LibraryToggle list="watchlist" movie={snapshot} variant="full" />
            </div>
            {/* Right under the title: "can I watch it tonight?" decides most clicks. */}
            <div className="pt-4">
              <WhereToWatch watch={movie.watch} movieTitle={movie.title} />
            </div>
          </div>
        </div>
      </section>

      {movie.cast.length > 0 && (
        <section aria-labelledby="cast-heading">
          <h2 id="cast-heading" className="mb-4 text-xl font-semibold">
            Oyuncular
          </h2>
          <ul className="flex snap-x gap-4 overflow-x-auto pb-2">
            {movie.cast.map((person) => {
              const photo = tmdbImageSrc(person.profilePath);
              return (
                <li key={`${person.id}-${person.character}`} className="w-28 shrink-0 snap-start">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-800">
                    {photo && (
                      <Image
                        src={photo}
                        alt={person.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <p className="mt-2 line-clamp-1 text-sm font-medium">{person.name}</p>
                  <p className="line-clamp-1 text-xs text-zinc-500">{person.character}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {movie.backdrops.length > 0 && (
        <section aria-labelledby="images-heading">
          <h2 id="images-heading" className="mb-4 text-xl font-semibold">
            Görseller
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {movie.backdrops.map((path) => (
              <li
                key={path}
                className="relative aspect-video overflow-hidden rounded-lg bg-zinc-800"
              >
                <Image
                  src={tmdbImageSrc(path)!}
                  alt={`${movie.title} sahnesi`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {movie.recommendations.length > 0 && (
        <section aria-labelledby="recs-heading">
          <h2 id="recs-heading" className="mb-4 text-xl font-semibold">
            Bunları da sevebilirsiniz
          </h2>
          <MovieGrid movies={movie.recommendations.slice(0, 10)} eager={false} />
        </section>
      )}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-8 py-10 sm:flex-row" aria-busy="true">
      <div className="aspect-[2/3] w-48 rounded-lg bg-zinc-800 sm:w-64" />
      <div className="flex-1 space-y-4">
        <div className="h-9 w-2/3 rounded bg-zinc-800" />
        <div className="h-4 w-1/3 rounded bg-zinc-800" />
        <div className="h-24 rounded bg-zinc-800" />
      </div>
    </div>
  );
}
