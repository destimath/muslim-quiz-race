# 🕌 Muslim Quiz Race — MVP

Game kuis edukasi Islam untuk anak 6–12 tahun. Rasa **Kahoot × Duolingo ×
casual game**, bersama maskot **Barakah** 🐱 si kucing oren berpeci hijau.
PWA mobile-first, ringan, murah di-hosting.

## Monorepo

```
docs/              PRD, IA + wireframes, design system, arsitektur + ERD + API
packages/shared/   @mqr/shared — aturan game, mesin skor, bank 120 soal
apps/web/          Next.js 15 + Tailwind + Framer Motion + PWA (Vercel)
apps/api/          NestJS + Prisma + Supabase Postgres (Railway)
```

## Jalankan cepat (demo mode, tanpa backend)

```bash
npm install
npm run build -w @mqr/shared
npm run dev:web        # → http://localhost:3000
```

Tanpa env Supabase, aplikasi otomatis berjalan **demo mode**: tombol
"▶ Main Sekarang" membuat profil tamu di localStorage dan seluruh game
(kuis, XP, level, misi, toko, badge, leaderboard bot) berjalan penuh di
klien dengan mesin aturan yang sama seperti server.

## Jalankan lengkap (Supabase + API)

1. **Supabase**: buat project → aktifkan Google provider (Authentication →
   Providers) → salin URL, anon key, JWT secret, dan connection string.
2. **API**:
   ```bash
   cp apps/api/.env.example apps/api/.env   # isi DATABASE_URL + SUPABASE_JWT_SECRET
   npm run build -w @mqr/shared
   npx prisma migrate dev --schema apps/api/prisma/schema.prisma
   npm run seed            # isi dunia/topik/120 soal/badge/toko
   npm run dev:api         # → http://localhost:4000
   ```
3. **Web**:
   ```bash
   cp apps/web/.env.example apps/web/.env.local   # isi env Supabase + API URL
   npm run dev:web
   ```

## Deploy

| Bagian | Platform | Catatan |
|---|---|---|
| `apps/web` | Vercel | Root directory `apps/web`; build command `cd ../.. && npm run build:web`; env `NEXT_PUBLIC_*` |
| `apps/api` | Railway | Start `npm run start -w @mqr/api`; jalankan `prisma migrate deploy` + `seed` sekali; env `DATABASE_URL`, `SUPABASE_JWT_SECRET`, `CORS_ORIGIN` |
| DB + Auth | Supabase | Free tier cukup untuk MVP |

## Skrip penting

```bash
npm run build          # shared + web + api
npm run build:web      # shared + web saja
npm run seed           # seed database dari @mqr/shared
npm run gen:icons -w @mqr/web   # regenerasi ikon PWA (PNG)
```

## Catatan produksi

- Font Baloo 2 dimuat dari Google Fonts saat runtime; untuk produksi
  sebaiknya self-host (unduh woff2 → `public/fonts` + `@font-face`).
- Kunci jawaban dikirim ke klien demi feedback instan pada timer 10 detik;
  server tetap menghitung ulang seluruh skor saat submit (sumber kebenaran).
- Service worker (next-pwa) nonaktif saat `next dev`, aktif saat build
  produksi.

Dokumen lengkap: lihat folder [`docs/`](docs/).
