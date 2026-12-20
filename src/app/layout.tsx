import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "CineMatch · Film keşfet", template: "%s · CineMatch" },
  description:
    "Türe, yıla, puana ve süreye göre film keşfedin; favorilerinizi ve izleme listenizi yönetin.",
};

export const viewport: Viewport = { themeColor: "#09090b", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Browser extensions (translators, password managers, dark-mode tools)
    // add attributes to <html> and <body> before React loads. Without this,
    // that shows up as a hydration error on first load.
    <html lang="tr" className={`${geist.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col bg-zinc-950 text-zinc-100" suppressHydrationWarning>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-amber-400 focus:px-3 focus:py-2 focus:text-zinc-950"
        >
          İçeriğe geç
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
          Film verileri{" "}
          <a href="https://www.themoviedb.org" className="text-zinc-400 hover:text-amber-400">
            TMDB
          </a>{" "}
          tarafından sağlanır. Bu ürün TMDB API&apos;sini kullanır ancak TMDB tarafından
          onaylanmamıştır.
        </footer>
      </body>
    </html>
  );
}
