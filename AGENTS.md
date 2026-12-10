<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# CineMatch: kodlama yönergesi

Bu dosya projede kod yazan yapay zekâ asistanları (Claude, Copilot, Codex, Cursor…) ve insanlar
için ortak kurallardır. Kısa tut; bir kural gerçekten sık hata önlüyorsa ekle.

## Proje

- Next.js 16 App Router + TypeScript (strict) + Tailwind CSS 4. Veri: TMDB API.
- Hesaplar isteğe bağlı: Better Auth + Postgres (Neon). Misafir modu her zaman tam çalışmalı.
- Arayüz metinleri **Türkçe**; kod, değişken adları ve commit mesajları **İngilizce**.
- Mimari ayrıntıları: `docs/ARCHITECTURE.md`. Hesap kurulumu: `docs/AUTH_SETUP.md`.

## Komutlar

| Ne                 | Komut                  |
| ------------------ | ---------------------- |
| Geliştirme         | `npm run dev`          |
| Tümü (CI ile aynı) | `npm run check`        |
| Biçim kontrolü     | `npm run format:check` |
| Üretim derlemesi   | `npm run build`        |
| DB tabloları       | `npm run db:migrate`   |

Bir işi bitti saymadan önce `npm run format:check`, `npm run check` ve `npm run build` geçmeli.
Build, sır (env) olmadan da geçmeli.

## Güvenlik (pazarlık yok)

- **Sırlar asla koda, loga, URL'ye veya commit'e girmez.** Hepsi `.env.local` içinde; yeni bir
  değişken eklenince `.env.example`'a boş hâliyle ve açıklamasıyla eklenir.
- Sunucuya özel kod `import "server-only"` ile başlar. Sırlar `NEXT_PUBLIC_` önekiyle tanımlanmaz.
- Dışarıdan gelen her veri (URL parametreleri, istek gövdesi, TMDB yanıtı, localStorage) **Zod
  ile doğrulanır**. Doğrulanmamış veri tip sistemine girmez.
- API route'ları: önce oturumu kontrol et (`getUserId`), sonra gövde boyutunu sınırla, sonra
  doğrula. Kullanıcı kimliği her zaman oturumdan alınır, istekten asla.
- SQL'de sadece parametreli sorgu (`$1`, `$2`). String birleştirme ile sorgu yazılmaz.
- `dangerouslySetInnerHTML`, `eval`, `new Function` kullanılmaz.
- Kimlik doğrulama, şifre, oturum, çerez kodu elle yazılmaz; Better Auth kullanılır.
- Yeni bağımlılık eklemeden önce: gerçekten gerekli mi, bakımı sürüyor mu, `npm audit` temiz mi?
- Kişisel veri (e-posta vb.) loglanmaz. Hata mesajları kullanıcıya iç ayrıntı sızdırmaz.

## Kod düzeni

- **Katmanlar:** `app/` ve `components/` sadece sunum. İş mantığı `lib/` altında, saf
  fonksiyonlar olarak. Sağlayıcıya özgü kod (TMDB, Postgres) kendi adaptör klasöründe.
- **Arayüze bağımlı ol:** Sayfalar `MovieRepository`'yi, store `LibraryStorage`'ı bilir. Yeni bir
  depolama veya veri kaynağı yeni bir adaptördür; mevcut bileşenler değişmez.
- Somut uygulamalar tek yerde bağlanır (`lib/movies/index.ts`, `lib/library/store.ts`).
- Varsayılan Server Component. `"use client"` sadece etkileşim gereken en küçük bileşende.
- Durum URL'de tutulabiliyorsa URL'de tutulur (filtreler, sayfa, arama).
- Her sabit tek yerde (`lib/filters/constants.ts` gibi); aynı liste iki yerde yazılmaz.
- `any` yok. Tipler `types/` veya Zod şemasından (`z.infer`) gelir.
- Küçük, tek işi olan fonksiyonlar. Açıklama satırı "ne" değil "neden" anlatır.

## Kullanılabilirlik ve erişilebilirlik

- Her etkileşimli öğe klavyeyle kullanılabilir; ikon düğmelerinde `aria-label` var.
- Yükleme, boş liste ve hata durumları her zaman gösterilir (`components/states.tsx`).
- Hata mesajları Türkçe, anlaşılır ve ne yapılacağını söyler ("Tekrar dene").
- Mobil öncelikli: önce dar ekran, sonra `sm:`/`md:` ile genişlet.
- Görseller `next/image` ile, anlamlı `alt` metniyle.

## Test

- Yeni mantık = yeni birim testi (Vitest, `*.test.ts` dosyası kodun yanında).
- Testler ağa ve veritabanına çıkmaz; bellek adaptörleri kullanılır (`createMemoryAdapter`,
  `createMemoryLibraryRepository`).
- Bir hatayı düzeltirken önce hatayı gösteren testi yaz.
- Testi geçirmek için test silinmez, atlanmaz, zayıflatılmaz.

## Git ve PR

- `main`'e doğrudan push yok. Her iş kendi dalında, PR ile gelir; CI yeşil olmadan birleşmez.
- Commit mesajı: `feat: ...`, `fix: ...`, `docs: ...`, `refactor: ...`, `test: ...`.
- PR küçük ve tek konulu olur. Açıklamada: ne değişti, nasıl test edildi, ekran görüntüsü (arayüzse).
- `.env*` dosyaları (`.env.example` hariç) asla commit edilmez.

## Asistanlara not

- Emin olmadığın Next.js API'leri için önce `node_modules/next/dist/docs/` oku (yukarıdaki not).
- Değişiklik kapsamının dışına taşma; ilgisiz dosyaları "düzeltme".
- Kullanıcı yeni başlıyor: yaptığın her adımın **nedenini** kısa ve sade Türkçe ile açıkla.
