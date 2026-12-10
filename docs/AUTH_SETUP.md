# Kullanıcı hesapları kurulumu

Giriş yapmak **isteğe bağlıdır**. Aşağıdaki ayarlar yapılmazsa site eskisi gibi misafir modunda
çalışır: favoriler ve izleme listesi tarayıcıda saklanır, "Giriş yap" düğmesi görünmez.

Ayarlar yapıldığında:

- Kullanıcılar **Google ile** veya **e-posta + şifre** ile giriş yapabilir / kayıt olabilir.
- Giriş yapan kullanıcının listeleri veritabanına kaydedilir, her cihazda aynıdır.
- Misafirken eklenen filmler ilk girişte hesaba **otomatik aktarılır**.
- Çıkış yapınca hesap listeleri bu tarayıcıdan silinir (ortak bilgisayarda güvenli).

Toplam süre yaklaşık 10 dakika. Hepsi ücretsiz.

## 1. Veritabanı (Neon, ücretsiz Postgres)

1. <https://neon.tech> adresinde GitHub hesabınla kayıt ol.
2. **Create project** de. İsim: `cinematch`, bölge: **Europe (Frankfurt)**.
3. Açılan ekranda **Connection string** kutusundaki adresi kopyala. Şuna benzer:
   `postgresql://kullanici:sifre@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`
4. `.env.local` dosyasında `DATABASE_URL=` satırının sonuna yapıştır.

## 2. Gizli anahtar

Proje klasöründe terminalde (PowerShell da olur) şunu çalıştır:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Çıkan değeri `.env.local` içinde `BETTER_AUTH_SECRET=` satırına yapıştır. Bu değeri kimseyle
paylaşma, GitHub'a koyma (`.env.local` zaten `.gitignore` içinde).

`BETTER_AUTH_URL=http://localhost:3000` satırını da ekle.

## 3. Tabloları oluştur

```bash
npm install
npm run db:migrate
```

`✓ Veritabanı hazır.` yazısını görmelisin. Bu komutu tekrar çalıştırmak zararsızdır.

Bu noktada e-posta + şifre ile giriş çalışır. `npm run dev` ile siteyi aç, sağ üstte
**Giriş yap** düğmesi görünür. (Düğme görünmüyorsa dev sunucusunu durdurup yeniden başlat.)

## 4. Google ile giriş (isteğe bağlı ama önerilir)

1. <https://console.cloud.google.com> adresine gir. Üstten **Yeni proje** oluştur: `CineMatch`.
2. Sol menü: **APIs & Services → OAuth consent screen** (yeni arayüzde **Google Auth Platform**).
   - **Get started** de. Uygulama adı: `CineMatch`, destek e-postası: kendi e-postan.
   - Kitle (Audience): **External**. İletişim e-postası gir, kaydet.
3. **Clients → Create client** (eski arayüzde **Credentials → Create credentials → OAuth client ID**).
   - Uygulama türü: **Web application**
   - **Authorized JavaScript origins:** `http://localhost:3000`
   - **Authorized redirect URIs:** `http://localhost:3000/api/auth/callback/google`
   - **Create** de.
4. Çıkan **Client ID** ve **Client secret** değerlerini `.env.local` içine yaz:

   ```
   GOOGLE_CLIENT_ID=....apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-....
   ```

5. Dev sunucusunu yeniden başlat. Giriş sayfasında **Google ile devam et** düğmesi görünür.

> Uygulama "Testing" durumundayken sadece **Audience → Test users** listesine eklediğin Google
> hesapları giriş yapabilir. Herkese açmak için aynı sayfada **Publish app** de (isim, e-posta,
> profil izni istediğimiz için Google incelemesi gerekmez).

## Tamamlanmış `.env.local` örneği

```
TMDB_ACCESS_TOKEN=eyJhbGciOi...
DATABASE_URL=postgresql://...neon.tech/neondb?sslmode=require
BETTER_AUTH_SECRET=8f3K...(44 karakter)
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=1234-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-...
```

## Canlıya alırken (Vercel)

1. Vercel proje ayarlarında **Environment Variables** bölümüne yukarıdaki değişkenlerin hepsini
   ekle. `BETTER_AUTH_URL` canlı adres olmalı, ör. `https://cinematch.vercel.app`.
2. Google Console'daki OAuth istemcisine canlı adresi de ekle:
   - Origin: `https://cinematch.vercel.app`
   - Redirect URI: `https://cinematch.vercel.app/api/auth/callback/google`
3. Neon'da **pooled** bağlantı adresini kullanmak önerilir (adreste `-pooler` geçer).

## Sık karşılaşılan sorunlar

| Belirti                                                       | Çözüm                                                                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| "Giriş yap" düğmesi yok                                       | `DATABASE_URL` ve `BETTER_AUTH_SECRET` dolu mu? Dev sunucusunu yeniden başlat.               |
| Google'da `redirect_uri_mismatch` hatası                      | Redirect URI tam olarak `http://localhost:3000/api/auth/callback/google` olmalı.             |
| Google'da "Access blocked / app not verified"                 | Hesabını **Test users** listesine ekle ya da uygulamayı **Publish** et.                      |
| `db:migrate` "connection" hatası veriyor                      | Neon adresini eksiksiz kopyaladığından ve sonunda `?sslmode=require` olduğundan emin ol.     |
| Aynı e-posta ile önce şifreyle sonra Google ile girildi, hata | Güvenlik gereği doğrulanmamış şifreli hesap Google'a otomatik bağlanmaz. Şifreyle giriş yap. |
