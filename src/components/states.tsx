import type { ReactNode } from "react";

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-700 px-6 py-16 text-center">
      <p className="text-4xl" aria-hidden>
        🎬
      </p>
      <h2 className="mt-4 text-lg font-semibold text-zinc-100">{title}</h2>
      {children && <div className="mt-2 text-sm text-zinc-400">{children}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-900/60 bg-rose-950/30 px-6 py-12 text-center"
    >
      <p className="text-4xl" aria-hidden>
        📡
      </p>
      <h2 className="mt-4 text-lg font-semibold text-rose-100">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-rose-200/80">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
