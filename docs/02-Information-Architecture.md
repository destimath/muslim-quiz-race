# Information Architecture, User Flow & Sitemap

## 1. Sitemap

```
Muslim Quiz Race (PWA)
│
├── /                     Splash / redirect (auth check)
├── /login                Login (Google, Email) + Barakah welcome
│
├── /home                 HOME TAB ────────────────────────────┐
│     ├─ Player header (avatar, name, level, XP bar, ⭐, 🔥)    │
│     ├─ Continue card (last played topic)                     │
│     ├─ Big PLAY button → /adventure                          │
│     ├─ Daily Missions (3)                                    │  Bottom Nav
│     └─ Leaderboard entry → /leaderboard                      │  ┌────────┐
│                                                              │  │ Home   │
├── /adventure            ADVENTURE TAB                        │  │ Petualangan
│     ├─ World 1 🏡 Desa Muslim   → topics → /quiz/[topic]     │  │ Hadiah │
│     ├─ World 2 🕌 Masjid        → topics → /quiz/[topic]     │  │ Profil │
│     ├─ World 3 📖 Madrasah      → topics → /quiz/[topic]     │  └────────┘
│     └─ World 4+ 🔒 Locked (teaser)                           │
│                                                              │
├── /shop                 REWARD TAB                           │
│     ├─ Tabs: Avatar · Aksesori · Latar · Bingkai             │
│     └─ Buy with ⭐ → equip                                    │
│                                                              │
├── /profile              PROFILE TAB ─────────────────────────┘
│     ├─ Avatar + frame, level name, XP, ⭐
│     ├─ Badge collection (5 slots)
│     ├─ Statistics (quizzes, correct %, best combo, streak)
│     └─ Logout
│
├── /leaderboard          Global | Weekly (from Home)
│
├── /quiz/[topicId]       QUIZ (fullscreen, no bottom nav)
│     ├─ HUD: progress 8/20 · timer ring · ❤️❤️❤️ · combo
│     ├─ Question card (image + text)
│     ├─ 4 answer buttons (red▲ blue◆ green● gold■)
│     ├─ Correct overlay (confetti, +XP, combo)
│     ├─ Wrong overlay (Barakah explains, correct answer)
│     └─ → /quiz/[topicId]/result
│
└── /quiz/[topicId]/result  RESULTS (fullscreen)
      ├─ Score, XP earned, ⭐ earned, best combo
      ├─ Level-up celebration (if any)
      ├─ Badge unlock celebration (if any)
      └─ Main Lagi · Kembali ke Peta
```

## 2. Primary User Flow — "First quiz of the day"

```
┌─────────┐   no session   ┌─────────┐  Google/Email  ┌──────────┐
│ Open    ├───────────────►│ /login  ├───────────────►│ /home    │
│ PWA     │                └─────────┘                │ Barakah  │
└────┬────┘                                           │ greets,  │
     │ has session                                    │ missions │
     └───────────────────────────────────────────────►│ shown    │
                                                      └────┬─────┘
                                                           │ tap PLAY
                                                           ▼
┌───────────────┐   pick topic   ┌────────────────────────────────┐
│ /adventure    ├───────────────►│ /quiz/[topic]                  │
│ world map     │                │ Q1..Q20 · 10s timer · 3 hearts │
└───────────────┘                │ per answer:                    │
                                 │  ✓ confetti +10XP (+5 combo)   │
                                 │  ✗ Barakah explains, -1 ❤️      │
                                 └───────────────┬────────────────┘
                                                 │ finish / 0 hearts
                                                 ▼
                     ┌───────────────────────────────────────────┐
                     │ /result: +100 XP bonus · ⭐ earned ·        │
                     │ level-up? badge? mission progress ticks   │
                     └──────────────┬───────────────┬────────────┘
                                    │ Main Lagi     │ Kembali
                                    ▼               ▼
                              /quiz/[topic]     /adventure or /home
```

## 3. Secondary Flows

**Buy avatar item:** Home → Reward tab → pick item → confirm (⭐ price) →
Barakah celebrates → item equipped → visible on Home/Profile immediately.

**Badge unlock:** any qualifying action → celebration modal on result screen
→ badge appears colored on Profile.

**Daily return:** open app next day → streak +1 🔥 → 3 fresh missions →
mission complete toast during play → claim rewards on Home.

## 4. Navigation Model

- **Bottom navigation (4 tabs):** Home · Petualangan (Adventure) · Hadiah
  (Reward Shop) · Profil. Persistent everywhere **except** quiz & result
  screens (fullscreen immersion, exit via ✕ with confirm).
- **Back behavior:** browser/hardware back returns to previous tab; quitting
  a quiz asks "Yakin mau keluar? Progresmu hilang lho 🥺".

## 5. Content Model

```
World (3)  ─┬─►  Topic (2 per world, 6 total)  ──►  Question pool (≥20/topic)
            └─►  lock state (world 4+ locked)

Question = { text, image(emoji/svg), 4 options, correctIndex,
             explanation (kid-friendly, 1 sentence), topicId }
```
