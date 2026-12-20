"use client";

import { useRef } from "react";

/**
 * Plays the trailer in a modal instead of sending people to YouTube.
 * `<dialog>` gives focus trapping and Esc-to-close for free. The iframe is
 * only rendered while open, so nothing loads from YouTube until asked.
 */
export function TrailerButton({ youtubeKey, title }: { youtubeKey: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  const open = () => {
    if (!frame.current || !dialog.current) return;
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeKey)}?autoplay=1&rel=0`;
    iframe.title = `${title} fragmanı`;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.className = "size-full";
    frame.current.replaceChildren(iframe);
    dialog.current.showModal();
  };

  // Removing the iframe stops playback.
  const onClose = () => frame.current?.replaceChildren();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="inline-flex items-center gap-2 rounded-full border border-zinc-600 px-4 py-2 text-sm text-zinc-100 transition hover:border-amber-400 hover:text-amber-400"
      >
        <span aria-hidden>▶</span> Fragman
      </button>
      <dialog
        ref={dialog}
        onClose={onClose}
        onClick={(e) => {
          // A click on the backdrop (the dialog itself, not its content) closes it.
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        aria-label={`${title} fragmanı`}
        className="m-auto w-[min(960px,92vw)] overflow-visible bg-transparent p-0 backdrop:bg-black/80 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="Fragmanı kapat"
            className="absolute -top-11 right-0 flex size-9 items-center justify-center rounded-full bg-zinc-800 text-zinc-100 transition hover:bg-zinc-700"
          >
            <span aria-hidden>✕</span>
          </button>
          <div ref={frame} className="aspect-video w-full overflow-hidden rounded-xl bg-black" />
        </div>
      </dialog>
    </>
  );
}
