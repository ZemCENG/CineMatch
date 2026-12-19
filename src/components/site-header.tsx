import Link from "next/link";
import { getAuthCapabilities } from "@/lib/auth/server";
import { UserMenu } from "./auth/user-menu";
import { LibraryCount } from "./library-count";

export function SiteHeader() {
  const auth = getAuthCapabilities();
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
            <span className="sm:hidden">Listem</span>
            <span className="hidden sm:inline">İzleme listesi</span>
            <LibraryCount list="watchlist" />
          </NavLink>
          {auth.enabled && (
            <span className="ml-1 sm:ml-2">
              <UserMenu />
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 rounded-full px-2.5 py-1.5 whitespace-nowrap sm:px-3 text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-50"
    >
      {children}
    </Link>
  );
}
