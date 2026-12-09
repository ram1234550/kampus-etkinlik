# Kampüs Etkinlikleri — Backend (Express + MongoDB, CRUD + JWT)

Etkinlikleri JSON olarak veren REST API. Veriler MongoDB'de (Mongoose) kalıcı olarak saklanır; sunucu kapanıp açılınca kayıtlar kaybolmaz. Kullanıcılar kayıt olur, giriş yapınca JWT token alır; etkinliği yalnızca sahibi değiştirebilir.

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # Windows: copy .env.example .env
npm run seed           # 1 seed kullanıcısı + 6 örnek etkinlik (önce eskileri siler)
npm run dev            # http://localhost:3000
```

## Ortam değişkenleri

| Değişken | Örnek | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | Veritabanı adresi; sonunda veritabanı adı `/kampus` |
| `JWT_SECRET` | uzun rastgele değer | Token'ları imzalayan gizli anahtar; yoksa sunucu açılmaz |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi |
| `CORS_ORIGIN` | `http://localhost:5173` | İstek atmasına izin verilen tek frontend adresi |

Gerçek adres (MongoDB Atlas, şifreli) ve gerçek `JWT_SECRET` sadece `.env` dosyasındadır; `.env` GitHub'a gönderilmez. `.env.example` yalnızca yer tutucu değer içerir.

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Listeyi getir; `?search=` (başlıkta arar, büyük/küçük harf fark etmez) ve `?category=` isteğe bağlı | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik (token ister; `owner` token'dan gelir) | 201 | 400, 401 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle (sadece sahibi) | 200 | 400, 401, 403, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil; yanıt gövdesi yok (sadece sahibi) | 204 | 401, 403, 404 | çalışıyor |
| POST | `/auth/register` | Kayıt: `{ name, email, password }` → kullanıcı | 201 | 400, 409 | çalışıyor |
| POST | `/auth/login` | Giriş: `{ email, password }` → `{ token, user }` | 200 | 401 | çalışıyor |
| GET | `/auth/me` | Token sahibini döndürür | 200 | 401 | çalışıyor |

**Status code'lar:** 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 token yok/geçersiz · 403 sahibi değil · 404 bulunamadı · 409 e-posta zaten kayıtlı · 500 sunucu hatası

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

- Biçimi geçersiz id (`/events/yok`) ve olmayan id → **404** (500 değil).
- Schema kuralına uymayan POST (eksik `title`/`category`/`date`, listede olmayan kategori, 3 harften kısa başlık) → **400**.
- PATCH: boş body, değiştirilemeyen alan (`_id`, `createdAt`, `updatedAt`, `__v`), schema kuralına uymayan değer → **400**.
- Tarih her yerde **"GG-AA-YYYY"** (`"15-10-2026"`); başka biçim (`"2026-12-20"`) ya da olmayan gün (`"31-02-2026"`) → **400**. Veritabanında gerçek `Date` olarak saklanır, böylece tarihe göre doğru sıralanır.
- Korumalı istekler başlık ister: `Authorization: Bearer <token>`. Token yok, bozuk, `Bearer` öneki yok, başka secret'la imzalanmış ya da süresi dolmuş → **401**.
- Parola veritabanında bcrypt hash'i (`passwordHash`) olarak saklanır; hiçbir yanıtta `passwordHash` yoktur.
- Login'de olmayan e-posta ve yanlış parola aynı yanıtı verir: **401** `"Invalid email or password"`.
- Body'deki `owner` yok sayılır; PATCH'te `owner` değiştirilemez (**400**).
- Beklenmeyen hata → **500** `"Server error"`; sunucu çalışmaya devam eder.

## Event şeması

| Alan | Tip | Kural |
|---|---|---|
| `title` | String | zorunlu, trim, 3–100 karakter |
| `category` | String | zorunlu, `Seminer` · `Atölye` · `Söyleşi` · `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu; API'de `"GG-AA-YYYY"` (`"01-12-2026"`) |
| `time` | String | varsayılan `""` |
| `location` | String | trim, varsayılan `""` |
| `description` | String | trim, en fazla 500 karakter |
| `owner` | ObjectId (User) | zorunlu; oluşturan kullanıcının `_id`'si |

## User şeması

| Alan | Tip | Kural |
|---|---|---|
| `name` | String | zorunlu, trim |
| `email` | String | zorunlu, benzersiz, küçük harf, trim |
| `passwordHash` | String | zorunlu, bcrypt hash; JSON'da gizli |

`timestamps: true` ile her kayıtta `createdAt` ve `updatedAt` vardır.

## Klasör yapısı

```
backend/
  src/
    app.js                          Express uygulaması, middleware, hata yakalayıcı
    server.js                       Önce veritabanına bağlanır, sonra portu dinler
    seed.js                         npm run seed: siler + seed kullanıcısı + 6 etkinlik (2'si geçmiş tarihli)
    utils/date.js                   "GG-AA-YYYY" <-> Date dönüşümü, bugünün başı
    config/database.js              MongoDB bağlantısı (MONGODB_URI)
    middleware/auth.js              Bearer token'ı doğrular, req.user = { id }
    models/user-model.js            User schema (passwordHash gizli)
    models/event-model.js           Event schema ve model (+ owner)
    data/seed-events.js             6 örnek etkinlik (id yok)
    routes/auth-routes.js           /auth/register, /auth/login, /auth/me
    routes/event-routes.js          Hangi adres hangi fonksiyona gider (yazma: auth)
    controllers/auth-controller.js  Kayıt, giriş (JWT), ben kimim
    controllers/event-controller.js İsteği işler, sahiplik kontrolü
  requests/kampus-api.json          Postman collection (18 istek)
  requests/run-results.json         Postman Collection Runner sonucu
  .env.example
  .gitignore
  package.json
```

## Test

`requests/kampus-api.json` dosyasını Postman'e içe aktar ve **Run collection** ile 18 isteği sırayla çalıştır. id'leri elle girmek gerekmez: 02 listedeki ilk `_id`'yi, 05 yeni oluşan kaydın `_id`'sini kaydeder; PATCH ve DELETE bu yeni kayıtla çalışır, seed verisi bozulmaz.

Hocanın test collection'ı ile (backend açıkken):

```bash
newman run https://webdersi.vercel.app/test.json
```

Son çalıştırmanın sonucu: `requests/run-results.json`.

## Geliştirici

Raimberdi Aitmamatov — 2616501812
