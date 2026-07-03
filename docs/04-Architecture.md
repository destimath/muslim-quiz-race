# System Architecture

## 1. Overview

```
┌───────────────────────────── Client (PWA) ─────────────────────────────┐
│  Next.js 15 (App Router) · React 19 · TS · Tailwind · Framer Motion   │
│  next-pwa/Workbox: app-shell cache, installable, splash, fullscreen    │
│  State: Zustand (player state) + React Query-ish fetch layer           │
│  Deployed on VERCEL                                                    │
└───────────────┬───────────────────────────────┬────────────────────────┘
                │ Supabase JS (auth only)        │ REST + Bearer JWT
                ▼                               ▼
┌────────────────────────┐      ┌──────────────────────────────────────┐
│  SUPABASE              │      │  NestJS API (Railway)                │
│  · Auth: Google, Email │      │  Guard verifies Supabase JWT (JWKS)  │
│  · PostgreSQL          │◄─────┤  Prisma ORM → Supabase Postgres      │
└────────────────────────┘      │  Modules: users, worlds, quiz, shop, │
                                │  missions, badges, leaderboard       │
                                └──────────────────────────────────────┘
```

**Auth flow:** client signs in via Supabase (Google OAuth / email+password),
gets a JWT, and sends it as `Authorization: Bearer` to the NestJS API. The
API verifies the token against Supabase's JWKS and upserts the local `User`
row on first request (`sub` = supabase user id).

**Anti-cheat (MVP-level):** the client never posts XP totals. It posts the
quiz session's per-question answers; the **server** re-scores against the DB,
computes XP/stars/combos, updates level, badges, missions, streak,
leaderboard. Timer enforcement is client-side only (acceptable for MVP).

**Demo mode (dev only):** when `NEXT_PUBLIC_SUPABASE_URL` is absent, the web
app runs fully client-side with a guest profile persisted in localStorage and
the shared question bank — so the game is playable without any backend. Same
UI, same rules engine (shared package).

## 2. Monorepo Folder Structure

```
muslim-quiz-race/
├── docs/                        # PRD, IA, design system, this file
├── package.json                 # npm workspaces root
├── packages/
│   └── shared/                  # @mqr/shared — single source of truth
│       └── src/
│           ├── constants.ts     # XP rules, levels, badges, missions, shop, worlds
│           ├── types.ts         # DTOs shared by web + api
│           ├── game.ts          # pure scoring engine (used by API & demo mode)
│           └── questions.ts     # question bank (seeds DB; powers demo mode)
├── apps/
│   ├── web/                     # Next.js 15 (Vercel)
│   │   ├── public/              # manifest, icons, splash
│   │   ├── src/
│   │   │   ├── app/             # routes: login, home, adventure, quiz/[topic],
│   │   │   │                    #         quiz/[topic]/result, shop, profile, leaderboard
│   │   │   ├── components/      # ui/ (GameButton, Card…), game/ (Mascot, TimerRing…)
│   │   │   ├── lib/             # supabase client, api client, utils
│   │   │   └── store/           # zustand player + quiz stores
│   │   └── next.config.mjs      # + @ducanh2912/next-pwa (Workbox)
│   └── api/                     # NestJS (Railway)
│       ├── prisma/
│       │   ├── schema.prisma
│       │   └── seed.ts          # seeds worlds/topics/questions/shop/badges from @mqr/shared
│       └── src/
│           ├── main.ts, app.module.ts
│           ├── auth/            # SupabaseJwtGuard + CurrentUser decorator
│           ├── prisma/          # PrismaService
│           ├── users/  worlds/  quiz/  shop/  missions/  leaderboard/
│           └── (each: module + controller + service)
└── README.md
```

## 3. Database ERD

```
┌──────────────┐      ┌───────────────┐      ┌──────────────┐
│ User         │      │ World         │      │ Topic        │
│──────────────│      │───────────────│      │──────────────│
│ id (supabase)│      │ id            │◄─┐   │ id           │
│ username     │      │ name  emoji   │  └───│ worldId      │
│ avatarKey    │      │ order locked  │      │ name  emoji  │
│ xp  stars    │      └───────────────┘      └──────┬───────┘
│ level        │                                    │ 1:N
│ streak       │      ┌───────────────┐      ┌──────▼───────┐
│ lastPlayedAt │      │ QuizSession   │      │ Question     │
│ equipped*    │      │───────────────│      │──────────────│
└──────┬───────┘      │ id  userId    │──────│ id  topicId  │
       │ 1:N          │ topicId score │ N:1  │ text  image  │
       ├──────────────│ correct wrong │      │ options[4]   │
       │              │ xpEarned      │      │ correctIndex │
       │              │ starsEarned   │      │ explanation  │
       │              │ maxCombo      │      └──────────────┘
       │              │ createdAt     │
       │              └───────────────┘
       │
       ├─── UserBadge (userId, badgeId, unlockedAt)   ──► Badge (5 rows)
       ├─── UserReward (userId, rewardId, equipped)   ──► RewardItem (shop)
       └─── UserMission (userId, missionId, date, progress, claimed)
                                                      ──► DailyMission (pool)

Leaderboard = query over User.xp (global) and SUM(QuizSession.xpEarned)
WHERE createdAt >= start_of_week (weekly). No separate table needed at MVP
scale; add a materialized view later if needed.
```

## 4. REST API

Base: `https://api.…/v1` · Auth: `Bearer <supabase JWT>` on all routes.

| Method | Path | Purpose |
|---|---|---|
| GET  | `/me` | Profile: xp, stars, level, streak, equipped items, badges, stats |
| PATCH| `/me` | Update username / avatarKey |
| GET  | `/worlds` | Worlds → topics, with per-user progress & lock state |
| GET  | `/topics/:id/quiz` | 20 random questions + session id. Includes `correctIndex`+`explanation` so feedback is instant within the 10s timer on slow networks; the server independently re-scores on submit and is the only writer of XP/stars |
| POST | `/quiz/submit` | `{sessionId, answers:[{questionId, answerIndex, timedOut}]}` → server scores → `{score, xp, stars, maxCombo, levelUp?, newBadges[], missionTicks[]}` |
| GET  | `/shop` | Items + owned/equipped flags |
| POST | `/shop/buy` | `{itemId}` → validates stars, atomic decrement |
| POST | `/shop/equip` | `{itemId}` |
| GET  | `/missions/today` | 3 daily missions + progress |
| POST | `/missions/:id/claim` | Claim reward (server validates completion) |
| GET  | `/leaderboard?scope=global\|weekly` | Top 50 + caller's rank |

Error shape: `{ statusCode, message, error }` (Nest default). All writes
idempotent where feasible (quiz submit keyed by sessionId).

## 5. Performance Plan (low-end Android)

- Emoji + inline SVG imagery → near-zero image bytes; any raster = WebP.
- `next/font` self-hosted single font family; no external font requests.
- Route-level code splitting (App Router default) + `next/dynamic` for
  confetti and result celebrations.
- Framer Motion via `LazyMotion`/`domAnimation` to trim bundle.
- Workbox: precache app shell; runtime `CacheFirst` for static, `NetworkFirst`
  for API GETs.
- No heavy libs: no chart libs, no moment, no lodash.

## 6. Deployment

| Piece | Where | Notes |
|---|---|---|
| `apps/web` | Vercel | env: `NEXT_PUBLIC_SUPABASE_URL/ANON_KEY`, `NEXT_PUBLIC_API_URL` |
| `apps/api` | Railway | env: `DATABASE_URL` (Supabase pooled), `SUPABASE_JWT_SECRET`, `CORS_ORIGIN` |
| Postgres + Auth | Supabase | Google provider configured in Supabase dashboard |
```
prisma migrate deploy → seed → railway up → vercel deploy
```
