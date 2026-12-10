# CineMatch 🎬

**Film keşif ve gelişmiş filtreleme platformu.** Türe, yayın yılına, puana ve süreye göre film
keşfedin; oyuncu, yönetmen ve görselleriyle film detaylarını inceleyin; favorilerinizi ve izleme
listenizi yönetin.

[![CI](https://github.com/ZemCENG/cinematch/actions/workflows/ci.yml/badge.svg)](https://github.com/ZemCENG/cinematch/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8)

## Özellikler

| ID    | Gereksinim     | Nasıl karşılanıyor                                                                                               |
| ----- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| FR-01 | Film listeleme | Ana sayfa TMDB `discover/movie` üzerinden popüler filmleri getirir                                               |
| FR-02 | Film arama     | 400 ms debounce'lu arama kutusu, `search/movie`                                                                  |
| FR-03 | Tür filtreleme | Türler TMDB'den dinamik gelir, birden çok tür seçilebilir                                                        |
| FR-04 | Puan filtresi  | Min/maks puan; güvenilir sonuç için asgari oy sayısı otomatik eklenir                                            |
| FR-05 | Yıl filtresi   | Yayın yılı aralığı (`primary_release_date`)                                                                      |
| FR-06 | Süre filtresi  | Dakika aralığı (`with_runtime`)                                                                                  |
| FR-11 | Ülke ve dil    | Yapım ülkesi, orijinal dil (dahil et / hariç tut), hazır seçimler (Hollywood, Türk, Avrupa, Asya, Asya'yı gizle) |
| FR-12 | Oy sayısı      | Varsayılan en az 50 oy; kullanıcı değiştirebilir, 0 ile kapatılır                                                |
| FR-07 | Sıralama       | Popülerlik, puan, en yeni, en eski, oy sayısı                                                                    |
| FR-08 | Film detayları | Oyuncular, yönetmen, açıklama, görseller, fragman ve öneriler                                                    |
| FR-09 | Favoriler      | Tek tıkla ekle/çıkar, ayrı sayfa, sekmeler arası senkron                                                         |
| FR-10 | İzleme listesi | Favorilerle aynı altyapı, ayrı liste                                                                             |
| FR-13 | Hesaplar       | İsteğe bağlı: Google veya e-posta ile giriş, listeler hesapta saklanır                                           |
| FR-14 | Nerede izlenir | Film sayfasında Türkiye'deki platformlar; filtrede "Platformlarım" (veri: JustWatch, TMDB üzerinden)             |
| FR-15 | Hızlı başla    | Ruh hâli kısayolları (Kahkaha, Gerilim, Klasikler…) ve "Şansıma bir film"                                        |

**Tüm filtreleme TMDB tarafında yapılır.** Binlerce film indirilip tarayıcıda süzülmez; filtreler
doğrudan Discover parametrelerine çevrilir.

### Teknik olmayan gereksinimler

- **Güvenlik:** TMDB anahtarı yalnızca sunucuda kullanılır (`server-only` modülleri). Tarayıcı
  TMDB'ye hiç istek atmaz; anahtar URL'ye değil `Authorization` başlığına konur.
- **Performans:** Sunucu tarafı önbellek (`"use cache"`, türler 1 gün, listeler/detaylar 1 saat),
  Partial Prerendering ile anında açılan sayfa iskeleti, `next/image` ile optimize görseller.
- **Kullanılabilirlik:** Mobil öncelikli responsive tasarım, klavye erişimi, ARIA etiketleri,
  "içeriğe geç" bağlantısı.
- **Hata yönetimi:** Tüm TMDB hataları tipli `TmdbError`'a dönüştürülür; kullanıcı anlaşılır bir
  mesaj ve "Tekrar dene" düğmesi görür. Bozuk URL parametreleri sayfayı kırmaz, sessizce atlanır.
- **Bakım kolaylığı:** Arayüz, veri erişimi ve kalıcı depolama katmanları arayüzlerle ayrılmıştır.
  Ayrıntılar: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- **Kod kalitesi:** TypeScript strict, Zod ile çalışma zamanı doğrulaması, ESLint, Prettier,
  Vitest birim testleri, GitHub Actions CI.

## Hızlı başlangıç

Gereksinimler: Node.js 22.12 veya üzeri ve ücretsiz bir [TMDB hesabı](https://www.themoviedb.org/signup).

```bash
git clone https://github.com/ZemCENG/cinematch.git
cd cinematch
npm install
cp .env.example .env.local   # TMDB_ACCESS_TOKEN değerini doldurun
npm run dev                   # http://localhost:3000
```

`TMDB_ACCESS_TOKEN` için [TMDB API ayarları](https://www.themoviedb.org/settings/api) sayfasındaki
**API Read Access Token** (v4) değerini kullanın. `NEXT_PUBLIC_` önekiyle tanımlamayın; aksi halde
anahtar tarayıcıya gider.

### Kullanıcı hesapları (isteğe bağlı)

Hesap ayarı yapılmazsa site misafir modunda tam çalışır. Google / e-posta ile giriş ve listelerin
veritabanında saklanması için adım adım kurulum: **[docs/AUTH_SETUP.md](docs/AUTH_SETUP.md)**.

## Komutlar

| Komut                | Açıklama                                      |
| -------------------- | --------------------------------------------- |
| `npm run dev`        | Geliştirme sunucusu                           |
| `npm run db:migrate` | Hesap tablolarını oluşturur (hesaplar açıksa) |
| `npm run build`      | Üretim derlemesi                              |
| `npm run check`      | Lint + tip kontrolü + testler                 |
| `npm test`           | Vitest birim testleri                         |
| `npm run format`     | Prettier ile biçimlendirme                    |

## Proje yapısı

```
src/
├── app/                      # Next.js App Router: sayfalar, hata ve 404 ekranları
│   ├── page.tsx              # Keşfet (arama + filtre + sıralama)
│   ├── movie/[id]/page.tsx   # Film detayı
│   ├── favorites/ watchlist/ # Kişisel listeler
├── components/               # Sunum bileşenleri (discover/ altında filtre arayüzü)
├── lib/
│   ├── filters/              # URL ⇄ filtre dönüşümü (Zod), sabitler
│   ├── movies/               # MovieRepository arayüzü + composition root
│   ├── tmdb/                 # TMDB adaptörü: HTTP istemcisi, şemalar, eşleyiciler, önbellek
│   ├── auth/                 # Better Auth ayarları, sunucu ve tarayıcı istemcisi
│   ├── db/                   # Postgres bağlantı havuzu
│   └── library/              # Favoriler/izleme listesi: model, store, depolama adaptörleri
├── types/                    # Alan (domain) tipleri
└── env.ts                    # Sunucu ortam değişkenleri doğrulaması
```

## Yol haritası

- [x] Kullanıcı hesabı (Better Auth: Google + e-posta) ve listelerin veritabanında saklanması
- [ ] Şifremi unuttum / e-posta doğrulama (e-posta gönderim servisi gerekiyor)
- [ ] Sonsuz kaydırma
- [ ] "Bu akşam ne izlesem?" rastgele öneri
- [ ] Yayın platformu filtresi (TMDB `with_watch_providers`, Türkiye bölgesi)
- [ ] Playwright ile uçtan uca testler
- [ ] Vercel'e deploy ve canlı demo linki

## Lisans ve atıf

MIT. Film verileri ve görseller [TMDB](https://www.themoviedb.org) tarafından sağlanır. Bu ürün TMDB
API'sini kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır.
