import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb/images";
import type { WatchAvailability, WatchProvider } from "@/types/movie";

/**
 * "Where can I watch this?" for the configured country. TMDB's terms require
 * crediting JustWatch, which supplies this data.
 */
export function WhereToWatch({ watch }: { watch: WatchAvailability | null }) {
  return (
    <section aria-labelledby="watch-heading" className="space-y-3">
      <h2 id="watch-heading" className="text-lg font-semibold">
        Nerede izlenir?
      </h2>
      {watch ? (
        <div className="space-y-3">
          <ProviderRow title="Abonelikle / ücretsiz" providers={watch.stream} />
          <ProviderRow title="Kirala" providers={watch.rent} />
          <ProviderRow title="Satın al" providers={watch.buy} />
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

function ProviderRow({ title, providers }: { title: string; providers: WatchProvider[] }) {
  if (providers.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-zinc-400 uppercase">{title}</h3>
      <ul className="flex flex-wrap gap-3">
        {providers.map((p) => {
          const logo = tmdbImageUrl(p.logoPath, "w92");
          return (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-xl bg-zinc-900 py-1.5 pr-3 pl-1.5 text-sm text-zinc-200"
            >
              {logo ? (
                <Image src={logo} alt="" width={32} height={32} className="rounded-lg" />
              ) : (
                <span className="size-8 rounded-lg bg-zinc-800" aria-hidden />
              )}
              {p.name}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
