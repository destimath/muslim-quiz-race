# Muslim Quiz Race — Product Requirement Document (MVP)

**Version:** 1.0 · **Date:** 2026-07-04 · **Status:** MVP Build

---

## 1. Product Vision

Muslim Quiz Race is a Progressive Web App that makes learning Islam feel like
playing a premium mobile game. It combines the quiz energy of **Kahoot**, the
habit loop of **Duolingo**, and the charm of a casual mobile game.

**The one question this MVP must answer:**

> "Will children enjoy learning Islam through a game?"

Everything in scope serves that question. Everything else is out.

## 2. Target Users

| Attribute | Detail |
|---|---|
| Age | Muslim children, 6–12 years old |
| Language | Bahasa Indonesia (UI copy), kid-friendly tone |
| Device | Low-end Android phones, mobile-first, PWA installed to home screen |
| Reading level | Short sentences, big text, icons + images over text |
| Supervision | Plays independently; no teacher/parent accounts in MVP |

## 3. Core Loop (the game, not the app)

```
 Open App → See Barakah + Daily Mission → Pick World on Map → Play 20-question Quiz
     ↑                                                              │
     │            Level Up · Badge Unlock · Buy Avatar Item          ▼
     └───────────── Earn XP + ⭐ Bintang Ilmu + Combo ◄─────────────┘
```

Session length target: **3–5 minutes per quiz**. A child should feel smarter
and rewarded every single session, and have one clear reason to return
tomorrow (streak + daily missions).

## 4. Scope

### 4.1 In Scope (MVP)

1. **Login** — Google Login + Email login (Supabase Auth). Nothing else.
2. **Home Screen** — avatar, username, level, XP progress, ⭐ Bintang Ilmu,
   streak, Continue/Play buttons, Reward Shop entry, daily missions, bottom
   nav (Home · Adventure · Reward · Profile).
3. **Adventure Map** — illustrated vertical world map, 3 worlds:
   - 🏡 **World 1 – Desa Muslim**: Adab Sehari-hari (Daily Manners), Doa Harian (Daily Dua)
   - 🕌 **World 2 – Masjid**: Wudhu, Shalat (Prayer)
   - 📖 **World 3 – Madrasah**: Hijaiyah, Al-Qur'an Dasar (Basic Quran)
   - Future worlds shown **locked** (visible ambition, no content).
4. **Quiz** — 20 questions, 10-second timer, multiple choice only (4 colorful
   Kahoot-style buttons), large image/emoji per question, progress bar,
   3 hearts. Hearts lost on wrong/timeout; quiz ends early at 0 hearts
   (still friendly — show results, no "game over" shaming).
5. **Answer Feedback** — correct: confetti, happy Barakah, +XP fly-up, combo
   counter, star burst. Wrong: friendly explanation + correct answer +
   encouragement from Barakah. **No punishment.**
6. **XP System** — +10 XP correct · +5 XP combo bonus (2+ streak) · +100 XP
   quiz finish bonus.
7. **Level System** — 5 named levels:
   L1 Santri Baru · L2 Rajin Belajar · L3 Anak Shalih · L4 Penjelajah Masjid ·
   L5 Pecinta Qur'an.
8. **Reward Currency** — ⭐ Bintang Ilmu, earned from quizzes and missions.
   No real money anywhere.
9. **Reward Shop** — virtual items only: avatars, peci, hijab, backgrounds,
   avatar frames.
10. **Badges** — exactly 5: Rajin Belajar, Ahli Wudhu, Pecinta Qur'an,
    Anak Shalih, Penjelajah Masjid.
11. **Daily Missions** — 3 per day (e.g., Play 1 Quiz, Play 3 Quizzes, Answer
    20 Questions correctly). Rewards: XP + ⭐.
12. **Leaderboard** — Global + Weekly only.
13. **Profile** — avatar, level, XP, stars, badge collection, statistics.
14. **PWA** — installable, offline app shell, splash screen, fullscreen,
    native feel.

### 4.2 Out of Scope (explicitly NOT built)

AI tutor · AI question generator · parent/teacher/school dashboards ·
multiplayer battle · Socket.IO · physical rewards · inventory management ·
push notifications · audio questions · puzzle/drag-drop/memory games ·
tournaments · event system · full admin CMS.

## 5. Game Design Details

### 5.1 XP & Levels

| Action | XP |
|---|---|
| Correct answer | +10 |
| Combo bonus (2nd+ consecutive correct) | +5 |
| Finish quiz (reach question 20 or run out of hearts after Q10) | +100 |

| Level | Name | XP required (cumulative) |
|---|---|---|
| 1 | Santri Baru | 0 |
| 2 | Rajin Belajar | 500 |
| 3 | Anak Shalih | 1,500 |
| 4 | Penjelajah Masjid | 3,000 |
| 5 | Pecinta Qur'an | 5,000 |

### 5.2 ⭐ Bintang Ilmu (currency)

| Source | Stars |
|---|---|
| Per correct answer | +1 |
| Perfect quiz (20/20) | +20 bonus |
| Daily mission | +5 to +15 |

### 5.3 Badges (5 total)

| Badge | Unlock rule |
|---|---|
| Rajin Belajar | Play quizzes 3 days in a row (streak ≥ 3) |
| Ahli Wudhu | Score ≥ 18/20 on a Wudhu quiz |
| Pecinta Qur'an | Finish 5 quizzes in Madrasah world |
| Anak Shalih | Reach Level 3 |
| Penjelajah Masjid | Finish every topic in the Masjid world |

### 5.4 Daily Missions (rotating pool)

| Mission | Reward |
|---|---|
| Main 1 kuis | +50 XP, +5 ⭐ |
| Main 3 kuis | +150 XP, +15 ⭐ |
| Jawab 20 soal dengan benar | +100 XP, +10 ⭐ |
| Dapatkan combo x5 | +80 XP, +8 ⭐ |
| Selesaikan kuis tanpa kehilangan hati | +120 XP, +12 ⭐ |

3 missions assigned per day, reset at midnight local (Asia/Jakarta).

### 5.5 Streak

A day counts if the child finishes ≥ 1 quiz. Streak shown on Home with 🔥.
Missing a day resets to 0 — but Barakah frames it positively ("Ayo mulai
petualangan baru!"), never as loss.

## 6. Mascot — Barakah 🐱

A cute orange cat wearing a green peci. Appears as an SVG character with
poses: **welcome** (waving), **cheer** (jumping, on correct answers &
level-up), **explain** (gentle, on wrong answers), **encourage** (thumbs up,
on results screen), **guide** (pointing, on map & empty states).

Voice & tone: warm, playful, always begins encouragement in Bahasa Indonesia
("MasyaAllah, hebat!", "Tidak apa-apa, ayo coba lagi!"). Barakah never
scolds.

## 7. Success Criteria (MVP acceptance)

A child can, unaided:

1. Login (Google or email)
2. Choose a world on the Adventure Map
3. Play a 20-question quiz with timer, hearts, combos
4. Earn XP and see it animate
5. Collect ⭐ Bintang Ilmu
6. Level up and see the celebration
7. Unlock a badge
8. Buy a virtual avatar item in the Reward Shop
9. Return the next day and see fresh Daily Missions + streak

**Quality bar:** feels like a polished commercial kids' game; loads fast on a
low-end Android; installable as a PWA.

## 8. Non-Functional Requirements

- **Performance:** < 200 KB first-load JS target per route, lazy loading,
  WebP/SVG assets only, code splitting, aggressive caching.
- **Cost:** free tiers — Vercel (web) + Railway (API) + Supabase (Postgres+Auth).
- **Offline:** app shell + static assets cached (Workbox); gameplay requires
  network for question fetch & score submission (retry queue is out of scope).
- **Accessibility:** touch targets ≥ 48px, high contrast text, no reliance on
  color alone (answer buttons carry shapes ▲ ◆ ● ■ like Kahoot).
- **Safety:** no chat, no user-generated content, no ads, no real money,
  leaderboard shows first names/usernames only.

## 9. Metrics to Watch (answering the MVP question)

- D1/D7 return rate (do kids come back?)
- Quizzes per session, quiz completion rate
- Average combo length (are they engaged or guessing?)
- Shop purchases per user (does the reward loop land?)
