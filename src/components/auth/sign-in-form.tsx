"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { authClient, authErrorMessage } from "@/lib/auth/client";

type Mode = "sign-in" | "sign-up";

const noop = () => () => {};
// Google redirects back here with ?error=... when something fails.
const hasErrorParam = () => new URLSearchParams(window.location.search).has("error");

const inputClass =
  "w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none";

export function SignInForm({ google }: { google: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [error, setError] = useState("");
  const googleFailed = useSyncExternalStore(noop, hasErrorParam, () => false);
  const message =
    error || (googleFailed ? "Google ile giriş tamamlanamadı. Lütfen tekrar deneyin." : "");
  const [busy, setBusy] = useState(false);
  const { data: session } = authClient.useSession();

  // Already signed in (or just finished signing in): go back to discovering.
  useEffect(() => {
    if (session?.user) router.replace("/");
  }, [session?.user, router]);

  async function onGoogle() {
    setBusy(true);
    setError("");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
      errorCallbackURL: "/sign-in?error=google",
    });
    if (error) {
      setError(authErrorMessage(error));
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    setBusy(true);
    setError("");
    const { error } =
      mode === "sign-in"
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({
            email,
            password,
            name: String(form.get("name") ?? "").trim() || email.split("@")[0],
          });
    setBusy(false);
    if (error) setError(authErrorMessage(error));
  }

  return (
    <div className="space-y-5">
      {google && (
        <>
          <button
            type="button"
            onClick={onGoogle}
            disabled={busy}
            className="flex w-full items-center justify-center gap-3 rounded-lg bg-white px-4 py-2.5 font-medium text-zinc-900 transition hover:bg-zinc-200 disabled:opacity-60"
          >
            <GoogleIcon />
            Google ile devam et
          </button>
          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span className="h-px flex-1 bg-zinc-800" />
            veya e-posta ile
            <span className="h-px flex-1 bg-zinc-800" />
          </div>
        </>
      )}

      <div role="tablist" className="grid grid-cols-2 rounded-lg bg-zinc-900 p-1 text-sm">
        {(["sign-in", "sign-up"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => {
              setMode(m);
              setError("");
            }}
            className={`rounded-md py-1.5 transition ${
              mode === m ? "bg-zinc-700 text-zinc-50" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {m === "sign-in" ? "Giriş yap" : "Kayıt ol"}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        {mode === "sign-up" && (
          <label className="block text-sm">
            <span className="mb-1 block text-zinc-300">Ad (isteğe bağlı)</span>
            <input name="name" autoComplete="name" maxLength={80} className={inputClass} />
          </label>
        )}
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-300">E-posta</span>
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-zinc-300">Şifre</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
            className={inputClass}
          />
          {mode === "sign-up" && (
            <span className="mt-1 block text-xs text-zinc-500">En az 8 karakter.</span>
          )}
        </label>

        {message && (
          <p role="alert" className="text-sm text-rose-300">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-medium text-zinc-950 transition hover:bg-amber-300 disabled:opacity-60"
        >
          {busy ? "Lütfen bekleyin…" : mode === "sign-in" ? "Giriş yap" : "Hesap oluştur"}
        </button>
      </form>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
