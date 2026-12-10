import Image from "next/image";
import { tmdbImageUrl, type PosterSize } from "@/lib/tmdb/images";

interface Props {
  path: string | null;
  title: string;
  size?: PosterSize;
  sizes?: string;
  /** Above-the-fold image: load immediately. */
  eager?: boolean;
  /** The page's main (LCP) image: also preload it in <head>. */
  preload?: boolean;
  className?: string;
}

export function MoviePoster({
  path,
  title,
  size = "w342",
  sizes,
  eager,
  preload,
  className,
}: Props) {
  const src = tmdbImageUrl(path, size);
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-800 ${className ?? ""}`}
    >
      {src ? (
        <Image
          src={src}
          alt={`${title} afişi`}
          fill
          sizes={sizes ?? "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"}
          className="object-cover"
          loading={eager || preload ? "eager" : "lazy"}
          preload={preload}
        />
      ) : (
        <div className="flex h-full items-center justify-center p-4 text-center text-sm text-zinc-500">
          {title}
        </div>
      )}
    </div>
  );
}
