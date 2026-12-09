import Link from "next/link";
import { LibraryCount } from "./library-count";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-bold tracking-tight text-zinc-50">
          Cine<span className="text-amber-400">Match</span>
        </Link>
        <nav aria-label="Ana menü" className="flex items-center gap-1 text-sm sm:gap-2">
          <NavLink href="/">Keşfet</NavLink>
          <NavLink href="/favorites">
            Favoriler <LibraryCount list="favorites" />
          </NavLink>
          <NavLink href="/watchlist">
            İzleme listesi <LibraryCount list="watchlist" />
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-50"
    >
      {children}
    </Link>
  );
}
