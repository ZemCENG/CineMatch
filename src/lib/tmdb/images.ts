const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export type PosterSize = "w185" | "w342" | "w500" | "w780";
export type BackdropSize = "w780" | "w1280" | "original";
export type ProfileSize = "w185" | "h632";
export type LogoSize = "w45" | "w92";

/** A fixed-size TMDB image URL, for places outside `next/image` (e.g. Open Graph). */
export function tmdbImageUrl(
  path: string | null | undefined,
  size: PosterSize | BackdropSize | ProfileSize | LogoSize,
): string | null {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : null;
}

/**
 * Source for `next/image`. The image loader replaces `original` with the
 * smallest TMDB size that fits the requested width, so the browser gets a
 * correctly sized file straight from TMDB's CDN.
 */
export function tmdbImageSrc(path: string | null | undefined): string | null {
  return tmdbImageUrl(path, "original");
}

/** Widths TMDB's image CDN serves for every image type. */
const TMDB_WIDTHS = [92, 154, 185, 342, 500, 780, 1280] as const;

const TMDB_IMAGE_PATTERN = /^https:\/\/image\.tmdb\.org\/t\/p\/[a-z0-9]+(\/[^/?#]+)$/;

/**
 * Rewrites a TMDB image URL to the smallest size at least `width` pixels
 * wide. Other URLs are returned unchanged.
 */
export function sizedTmdbUrl(src: string, width: number): string {
  const match = TMDB_IMAGE_PATTERN.exec(src);
  if (!match) return src;
  const fit = TMDB_WIDTHS.find((w) => w >= width);
  return `${IMAGE_BASE_URL}/${fit ? `w${fit}` : "original"}${match[1]}`;
}
