# Mimari

## Genel bakış

```mermaid
flowchart LR
  Browser["Tarayıcı<br/>(Client Components)"] -- "URL (?genres=28&yearFrom=2000)" --> Page
  subgraph Server["Next.js sunucusu"]
    Page["Server Components<br/>app/page.tsx, movie/[id]"] --> Repo["MovieRepository<br/>(arayüz)"]
    Repo --> Adapter["TMDB adaptörü<br/>'use cache'"]
    Adapter --> Client["tmdbFetch<br/>Bearer token + Zod"]
  end
  Client -- HTTPS --> TMDB[(TMDB API)]
  Browser -- "favoriler / izleme listesi" --> Store["LibraryStore"] --> Storage["LibraryStorage<br/>(localStorage)"]
```

1. **URL tek doğruluk kaynağıdır.** Arama, filtre, sıralama ve sayfa adres çubuğunda tutulur.
   Linkler paylaşılabilir, geri/ileri tuşları çalışır, yenilemede durum kaybolmaz.
2. Sayfa bir **Server Component**'tir. `searchParams` Zod ile doğrulanıp tipli `MovieFilters`
   nesnesine çevrilir (`lib/filters/schema.ts`).
3. Sayfa yalnızca `MovieRepository` arayüzünü bilir. TMDB'ye özgü her şey `lib/tmdb/` içindedir.
4. TMDB adaptörü filtreleri Discover parametrelerine çevirir (`discover-query.ts`), yanıtı
   önbelleğe alır ve Zod ile doğrular, ardından alan tiplerine eşler (`mappers.ts`).
5. İstemci tarafında sadece etkileşim vardır: filtre formu URL'yi günceller, sunucu yeni sonucu
   akış (streaming) ile gönderir.

### Ayrı bir `/api` proxy'si neden yok?

TMDB çağrıları zaten sunucuda çalışan bileşenlerden yapılıyor; tarayıcı TMDB'yi hiç görmüyor.
Ek bir route handler sadece bir ağ adımı daha eklerdi. İleride bir mobil uygulama veya sonsuz
kaydırma gerekirse `app/api/movies/route.ts` aynı `movieRepository` ile birkaç satırda eklenir.

## Katmanlar

| Katman    | Klasör                | Sorumluluk                                                    | Bağımlı olduğu                 |
| --------- | --------------------- | ------------------------------------------------------------- | ------------------------------ |
| Sunum     | `app/`, `components/` | Render, kullanıcı etkileşimi                                  | `movies`, `filters`, `library` |
| Uygulama  | `lib/filters`         | URL ⇄ filtre dönüşümü ve doğrulama                            | `zod`                          |
| Port      | `lib/movies`          | `MovieRepository` sözleşmesi, composition root                | `types`                        |
| Adaptör   | `lib/tmdb`            | HTTP, önbellek, şema doğrulama, eşleme                        | `movies`, `filters`            |
| Kalıcılık | `lib/library`         | Favoriler/izleme listesi modeli, store ve depolama            | —                              |
| Alan      | `types/`              | Sağlayıcıdan bağımsız tipler (`MovieSummary`, `MovieDetails`) | —                              |

## SOLID nasıl uygulandı

- **S, tek sorumluluk:** `client.ts` sadece HTTP ve hata dönüşümü yapar; `schemas.ts` sadece
  doğrular; `mappers.ts` sadece dönüştürür; `discover-query.ts` sadece filtreleri TMDB
  parametrelerine çevirir. `LibraryStore` durum yönetir, kalıcılığı `LibraryStorage`'a bırakır.
- **O, açık/kapalı:** Yeni bir sıralama seçeneği `SORT_OPTIONS` dizisine bir satır eklemekle
  gelir, bileşenler değişmez. Yeni bir veri sağlayıcısı yeni bir `MovieRepository` uygulamasıdır.
- **L, Liskov:** `createLocalStorageAdapter` ve `createMemoryAdapter` aynı `LibraryStorage`
  sözleşmesini karşılar; testler bellek adaptörüyle, uygulama localStorage ile çalışır.
- **I, arayüz ayrımı:** Bileşenler ihtiyaç duydukları kadarını alır (`useInList`,
  `useLibraryList`); kart bileşeni tüm film nesnesini değil küçük bir anlık görüntüyü saklar.
- **D, bağımlılıkların tersine çevrilmesi:** Sayfalar `MovieRepository`'ye, store
  `LibraryStorage`'a bağımlıdır. Somut uygulamalar tek bir yerde (`lib/movies/index.ts`,
  `lib/library/store.ts`) bağlanır.

## Önemli kararlar

| Karar                                           | Gerekçe                                                                                                                                   |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router + Cache Components           | Sunucu bileşenleri anahtarı gizler; `"use cache"` ile istek bazlı önbellek, PPR ile hızlı ilk açılış                                      |
| Zod ile hem URL hem TMDB yanıtı doğrulaması     | Dışarıdan gelen hiçbir veri tip sistemine kontrolsüz girmez                                                                               |
| Arama modunda filtreler kapalı                  | TMDB `search/movie` uç noktası tür/puan/süre filtresini desteklemiyor; sayfa bazlı istemci filtresi yanıltıcı sayfalama üretirdi          |
| Dil hariç tutma = diğer tüm diller              | TMDB'de `without_original_language` yok; `/configuration/languages` listesinden hariç tutulanlar çıkarılıp `with_original_language` ile ` | ` (VEYA) olarak gönderilir |
| Varsayılan asgari 50 oy                         | Popülerlik sırasında az bilinen yapımların listeyi doldurmasını önler; kullanıcı açıkça değer girerse o geçerlidir                        |
| Puan filtresinde asgari 150 oy                  | Tek oyla 10 puan alan filmlerin listeyi doldurmasını engeller                                                                             |
| "En yeni" sıralamasında bugünden sonrası hariç  | Henüz çıkmamış, puansız filmler listenin başına gelmesin                                                                                  |
| Favoriler önce localStorage'da                  | Hesap gerektirmeden çalışır; `LibraryStorage` arayüzü sayesinde veritabanına geçiş tek adaptör                                            |
| `useSyncExternalStore` ile kendi store'umuz     | Ek bağımlılık yok, hydration uyuşmazlığı yok, sekmeler arası senkron                                                                      |
| TMDB isteklerinde 2 yeniden deneme              | İlk açılışta ağ/zaman aşımı/5xx hataları ara sıra olur; kısa bir yeniden deneme kullanıcıya hata sayfası göstermez                        |
| Görseller özel loader ile doğrudan TMDB CDN'den | TMDB zaten boyutlandırılmış görsel sunar; Next görsel optimizasyonu her afişi ayrıca dönüştürüp ilk yüklemeyi yavaşlatıyordu              |
| Filtre çipleri tıklanınca hemen uygulanır       | "Uygula" düğmesini unutmak yok; `useOptimistic` sayesinde art arda tıklamalar birbirini ezmez. Elle sayı girişi "Gelişmiş"te kalır        |
| Sayfalama linklerle                             | SEO dostu, paylaşılabilir, JavaScript olmadan da çalışır                                                                                  |

## Kullanıcı hesapları

Hesaplar **isteğe bağlıdır**. `DATABASE_URL` veya `BETTER_AUTH_SECRET` yoksa `readAuthConfig()`
`null` döner: giriş düğmesi gizlenir, `/api/auth` ve `/api/library` 404 verir, uygulama misafir
modunda çalışır. Kurulum: [AUTH_SETUP.md](AUTH_SETUP.md).

```mermaid
flowchart LR
  UI["LibraryToggle / LibraryView"] --> Store["LibraryStore"]
  Store -- misafir --> Local["createLocalStorageAdapter"]
  Store -- giriş yapmış --> Account["createAccountAdapter<br/>(localStorage önbelleği)"]
  Account -- "GET/PUT /api/library" --> Handlers["createLibraryHandlers"]
  Handlers --> Repo["LibraryRepository<br/>(Postgres)"]
  UserMenu["UserMenu (useSession)"] -- "setLibraryOwner(userId)" --> Store
```

- **Kimlik doğrulama:** [Better Auth](https://www.better-auth.com). Google OAuth ve e-posta + şifre.
  Oturum veritabanında, çerez `HttpOnly`. Tablolar `npm run db:migrate` ile oluşturulur.
- **Depolama değişimi:** `UserMenu` oturumu izler ve `setLibraryOwner` çağırır. `LibraryStore`
  aynı `LibraryStorage` arayüzü üzerinden adaptör değiştirir; arayüz bileşenleri hiç değişmedi.
- **Misafir verisinin aktarılması:** İlk senkronda sunucudaki liste ile tarayıcıdaki misafir
  listesi `mergeLibraries` ile birleştirilir (aynı film tekrar etmez), hesaba yazılır ve misafir
  listesi temizlenir.
- **Senkron:** Değişiklikler 400 ms gecikmeyle tek istekte gönderilir. Sekmeye dönülünce sunucudan
  tekrar okunur (başka cihazdaki değişiklikler gelir). Son yazan kazanır.
- **Veri modeli:** Kullanıcı başına tek satır (`user_library.data` JSONB). Liste her zaman bütün
  olarak okunup yazıldığı için basit ve hızlı; Zod ile doğrulanır, liste başına 5000 film sınırı.
- **Statik sayfalar korunur:** Oturum sunucuda okunmaz, tarayıcıda okunur. Böylece sayfalar
  önceden üretilmeye (PPR) devam eder.

## Hata yönetimi

`tmdbFetch` her hatayı türüne göre sınıflandırır: `unauthorized`, `not_found`, `rate_limited`,
`upstream`, `network`, `timeout` (8 sn), `invalid_response`. `not_found` detay sayfasında 404'e
çevrilir; diğerleri `app/error.tsx` tarafından Türkçe, anlaşılır bir mesaj ve "Tekrar dene"
düğmesiyle gösterilir. Hatalar önbelleğe alınmaz.

## Test stratejisi

Saf fonksiyonlar ve sınırlar birim testleriyle korunur (Vitest):

- `filters/schema.test.ts`: URL ayrıştırma, geçersiz değerler, ters aralıklar, gidiş-dönüş
- `tmdb/discover-query.test.ts`: filtrelerin TMDB parametrelerine eşlenmesi
- `tmdb/client.test.ts`: token'ın URL'ye sızmaması, HTTP hata eşlemesi, şema doğrulaması
- `tmdb/mappers.test.ts`: TMDB → alan tipi dönüşümü
- `library/library-store.test.ts`: liste mantığı, bozuk veri kurtarma, abonelik

CI her push ve PR'da biçim, lint, tip kontrolü, test ve üretim derlemesini çalıştırır.
