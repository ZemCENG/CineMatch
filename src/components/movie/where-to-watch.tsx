import Image from "next/image";
import { tmdbImageSrc } from "@/lib/tmdb/images";
import { providerLink } from "@/lib/watch/provider-links";
import type { WatchAvailability, WatchProvider } from "@/types/movie";

interface Props {
  watch: WatchAvailability | null;
  movieTitle: string;
}

/**
 * "Where can I watch this?" for the configured country. TMDB's terms require
 * crediting JustWatch, which supplies this data.
 */
export function WhereToWatch({ watch, movieTitle }: Props) {
  const row = { movieTitle, fallback: watch?.link ?? null };
  return (
    <section aria-labelledby="watch-heading" className="space-y-3">
      <h2 id="watch-heading" className="text-lg font-semibold">
        Nerede izlenir?
      </h2>
      {watch ? (
        <div className="space-y-3">
          <ProviderRow
            title="Abonelikle / ücretsiz"
            action="İzle"
            providers={watch.stream}
            {...row}
          />
          <ProviderRow title="Kirala" action="Kirala" providers={watch.rent} {...row} />
          <ProviderRow title="Satın al" action="Satın al" providers={watch.buy} {...row} />
          {watch.link && (
            <a
              href={watch.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm text-amber-400 underline-offset-2 hover:underline"
            >
              Tüm seçenekleri ve fiyatları gör ↗
            </a>
          )}
        </div>
      ) : (
        <p className="text-sm text-zinc-400">
          Bu film şu an Türkiye&apos;de hiçbir dijital platformda görünmüyor.
        </p>
      )}
      <p className="text-xs text-zinc-500">
        Platform bilgileri{" "}
        <a
          href="https://www.justwatch.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-zinc-400 hover:text-amber-400"
        >
          JustWatch
        </a>{" "}
        tarafından sağlanır ve değişebilir.
      </p>
    </section>
  );
}

interface RowProps {
  title: string;
  /** Verb on each tile: what clicking it does. */
  action: string;
  providers: WatchProvider[];
  movieTitle: string;
  fallback: string | null;
}

function ProviderRow({ title, action, providers, movieTitle, fallback }: RowProps) {
  if (providers.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">{title}</h3>
      <ul className="flex flex-wrap gap-3">
        {providers.map((p) => {
          const link = providerLink(p.name, movieTitle, fallback);
          const content = <ProviderTileContent provider={p} action={link ? action : null} />;
          return (
            <li key={p.id}>
              {link ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${p.name}: ${action} (yeni sekmede açılır)`}
                  title={link.direct ? `${p.name} uygulamasında ara` : "Tüm seçenekleri gör"}
                  className={`${tileClass} transition hover:bg-zinc-800 hover:ring-1 hover:ring-amber-400/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400`}
                >
                  {content}
                </a>
              ) : (
                <div className={tileClass}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const tileClass =
  "group flex items-center gap-2 rounded-xl bg-zinc-900 py-1.5 pr-3 pl-1.5 text-sm text-zinc-200";

function ProviderTileContent({
  provider,
  action,
}: {
  provider: WatchProvider;
  action: string | null;
}) {
  const logo = tmdbImageSrc(provider.logoPath);
  return (
    <>
      {logo ? (
        <Image src={logo} alt="" width={32} height={32} className="rounded-lg" />
      ) : (
        <span className="size-8 rounded-lg bg-zinc-800" aria-hidden />
      )}
      {provider.name}
      {action && (
        <span className="ml-1 text-xs font-medium text-amber-400 group-hover:underline" aria-hidden>
          {action} ↗
        </span>
      )}
    </>
  );
}
