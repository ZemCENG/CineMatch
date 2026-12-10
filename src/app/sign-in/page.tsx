import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/sign-in-form";
import { EmptyState } from "@/components/states";
import { getAuthCapabilities } from "@/lib/auth/server";

export const metadata: Metadata = { title: "Giriş yap" };

export default function Page() {
  const auth = getAuthCapabilities();

  if (!auth.enabled) {
    return (
      <EmptyState title="Hesaplar henüz etkin değil">
        Misafir olarak tüm özellikleri kullanabilirsiniz; listeleriniz bu tarayıcıda saklanır.{" "}
        <Link href="/" className="text-amber-400 hover:underline">
          Keşfetmeye dönün
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-bold tracking-tight">CineMatch hesabı</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-400">
        Giriş yapmak isteğe bağlıdır. Hesapla favorileriniz ve izleme listeniz her cihazda sizinle
        olur; bu tarayıcıdaki listeleriniz hesabınıza aktarılır.
      </p>
      <SignInForm google={auth.google} />
      <p className="mt-6 text-center text-sm">
        <Link href="/" className="text-zinc-400 hover:text-amber-400">
          Misafir olarak devam et
        </Link>
      </p>
    </div>
  );
}
