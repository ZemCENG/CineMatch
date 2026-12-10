import type { Metadata } from "next";
import { LibraryStorageHint } from "@/components/library-storage-hint";
import { LibraryView } from "@/components/library-view";

export const metadata: Metadata = { title: "İzleme listesi" };

export default function Page() {
  return (
    <>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">İzleme listesi</h1>
      <p className="mt-1 mb-8 text-sm text-zinc-400">
        Daha sonra izlemek istediğiniz filmler. <LibraryStorageHint />
      </p>
      <LibraryView list="watchlist" />
    </>
  );
}
