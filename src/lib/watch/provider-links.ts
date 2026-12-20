/**
 * Links from a streaming service to the film on that service.
 *
 * TMDB tells us *where* a film is available but gives no per-service deep
 * link (those belong to JustWatch). The next best thing is the service's own
 * search page for the title: one click away from "play". Services we have no
 * reliable search URL for fall back to TMDB's watch page, which links to
 * the exact title through JustWatch.
 */

interface SearchRule {
  /** Matched against the lower-cased provider name from TMDB. */
  match: RegExp;
  url: (query: string) => string;
}

const SEARCH_RULES: readonly SearchRule[] = [
  { match: /netflix/, url: (q) => `https://www.netflix.com/search?q=${q}` },
  {
    match: /amazon|prime video/,
    url: (q) => `https://www.primevideo.com/search?phrase=${q}`,
  },
  { match: /disney/, url: (q) => `https://www.disneyplus.com/search?q=${q}` },
  { match: /apple tv/, url: (q) => `https://tv.apple.com/search?term=${q}` },
  { match: /mubi/, url: (q) => `https://mubi.com/search/films?query=${q}` },
  { match: /youtube/, url: (q) => `https://www.youtube.com/results?search_query=${q}` },
  { match: /google play/, url: (q) => `https://play.google.com/store/search?q=${q}&c=movies` },
];

export interface ProviderLink {
  href: string;
  /** `true` when the link opens the service itself, not the TMDB overview. */
  direct: boolean;
}

export function providerLink(
  providerName: string,
  movieTitle: string,
  fallback: string | null,
): ProviderLink | null {
  const name = providerName.toLowerCase();
  const rule = SEARCH_RULES.find((r) => r.match.test(name));
  if (rule) return { href: rule.url(encodeURIComponent(movieTitle)), direct: true };
  return fallback ? { href: fallback, direct: false } : null;
}
