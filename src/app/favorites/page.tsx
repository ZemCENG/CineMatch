import type { Metadata } from "next";
import { LibraryStorageHint } from "@/components/library-storage-hint";
import { LibraryView } from "@/components/library-view";

export const metadata: Metadata = { title: "Favoriler" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Favoriler</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-400">
        Beğendiğiniz filmler. <LibraryStorageHint />
      </p>
      <LibraryView list="favorites" />
    </>
  );
}
