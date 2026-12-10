import { RANDOM_PICK_PAGES } from "@/lib/filters/constants";
import { parseFilters, serializeFilters } from "@/lib/filters/schema";
import { movieRepository } from "@/lib/movies";

const randomIndex = (length: number) => Math.floor(Math.random() * length);

/**
 * "Surprise me": picks a random movie that matches the current filters and
 * redirects to its page. Picks from the top pages only, so the surprise is
 * still a film people actually liked.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const filters = { ...parseFilters(url.searchParams), q: undefined, page: 1 };
  const backToList = () => Response.redirect(new URL(`/?${serializeFilters(filters)}`, url), 303);

  try {
    const first = await movieRepository.discover(filters);
    if (first.results.length === 0) return backToList();
    const page = 1 + randomIndex(Math.min(first.totalPages, RANDOM_PICK_PAGES));
    const list = page === 1 ? first : await movieRepository.discover({ ...filters, page });
    const pool = list.results.length ? list.results : first.results;
    const pick = pool[randomIndex(pool.length)];
    return Response.redirect(new URL(`/movie/${pick.id}`, url), 303);
  } catch {
    return backToList();
  }
}
