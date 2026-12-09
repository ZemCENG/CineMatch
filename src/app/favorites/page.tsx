import type { Metadata } from "next";
import { LibraryView } from "@/components/library-view";

export const metadata: Metadata = { title: "Favoriler" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Favoriler</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-400">
        Beğendiğiniz filmler. Bu tarayıcıda saklanır.
      </p>
      <LibraryView list="favorites" />
    </>
  );
}
