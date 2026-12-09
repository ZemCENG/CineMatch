"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      title="Film verilerine şu an ulaşılamıyor"
      message="Film servisi yanıt vermedi ya da bağlantı kesildi. Birkaç saniye sonra tekrar deneyin."
      action={
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
        >
          Tekrar dene
        </button>
      }
    />
  );
}
