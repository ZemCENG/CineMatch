"use client";

import type { ImageLoaderProps } from "next/image";
import { sizedTmdbUrl } from "./images";

/*
 * TMDB already serves pre-sized, compressed images from a CDN. Loading them
 * directly skips a round trip through Next's image optimizer, which was the
 * slowest part of a cold page load (every poster converted on demand).
 */
export default function tmdbImageLoader({ src, width }: ImageLoaderProps): string {
  return sizedTmdbUrl(src, width);
}
