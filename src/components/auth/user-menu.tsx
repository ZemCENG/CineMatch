"use client";

import Link from "next/link";
import { useEffect } from "react";
import { authClient } from "@/lib/auth/client";
import { setLibraryOwner } from "@/lib/library/store";

/**
 * Header account area. Also tells the library which storage to use: the
 * guest library in this browser, or the signed-in user's account.
 */
export function UserMenu() {
  const { data, isPending } = authClient.useSession();
  const user = data?.user ?? null;
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!isPending) setLibraryOwner(userId);
  }, [isPending, userId]);

  if (isPending) {
    return <span className="size-8 animate-pulse rounded-full bg-zinc-800" aria-hidden />;
  }

  if (!user) {
    return (
      <Link
        href="/sign-in"
        className="rounded-full border border-zinc-700 px-3 py-1.5 text-zinc-100 transition hover:border-amber-400 hover:text-amber-400"
      >
        Giriş yap
      </Link>
    );
  }

  const initial = (user.name || user.email).trim().charAt(0).toLocaleUpperCase("tr");

  return (
    <details className="relative">
      <summary
        className="flex size-8 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full bg-amber-400 font-semibold text-zinc-950 [&::-webkit-details-marker]:hidden"
        aria-label="Hesap menüsü"
      >
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- avatar from the sign-in provider
          <img
            src={user.image}
            alt=""
            className="size-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          initial
        )}
      </summary>
      <div className="absolute right-0 mt-2 w-56 rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-sm shadow-xl">
        <p className="truncate font-medium text-zinc-100">{user.name}</p>
        <p className="truncate text-xs text-zinc-400">{user.email}</p>
        <p className="mt-2 text-xs text-zinc-500">Listeleriniz hesabınıza kaydediliyor.</p>
        <button
          type="button"
          onClick={() => void authClient.signOut()}
          className="mt-3 w-full rounded-lg border border-zinc-700 px-3 py-1.5 text-left text-zinc-200 transition hover:border-rose-400 hover:text-rose-300"
        >
          Çıkış yap
        </button>
      </div>
    </details>
  );
}
