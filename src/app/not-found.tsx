import Link from "next/link";
import { EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <EmptyState title="Aradığınız sayfa bulunamadı">
      <Link href="/" className="text-amber-400 hover:underline">
        Keşfet sayfasına dön
      </Link>
    </EmptyState>
  );
}
