# Design System & UI Spec

Premium kids' mobile game feel — Duolingo × Kahoot × casual game. Cute,
cheerful, rounded, bright, colorful, smooth, big touch areas. **Not**
e-learning.

## 1. Color Palette

| Token | Hex | Use |
|---|---|---|
| `emerald-500` | `#10b981` | Primary actions, PLAY, success, Barakah's peci |
| `emerald-600` | `#059669` | Primary pressed / 3D button edge |
| `gold-400` | `#fbbf24` | ⭐ Bintang Ilmu, XP, highlights, badge glow |
| `sky-400` | `#38bdf8` | Secondary accents, water on map, info |
| `purple-500` | `#8b5cf6` | Quiz HUD, headers, magic/celebration |
| `purple-900` | `#3b1c6e` | Quiz screen background (Kahoot-dark vibe) |
| `white` | `#ffffff` | Cards |
| Answer red | `#ef4444` | Answer button A ▲ |
| Answer blue | `#3b82f6` | Answer button B ◆ |
| Answer green | `#22c55e` | Answer button C ● |
| Answer gold | `#f59e0b` | Answer button D ■ |

**Backgrounds:** soft vertical gradients, never flat gray:
- App: `linear-gradient(180deg, #ecfdf5 0%, #e0f2fe 60%, #ede9fe 100%)`
- Quiz: `linear-gradient(180deg, #4c1d95 0%, #3b1c6e 100%)`
- Celebration: `linear-gradient(180deg, #059669, #10b981)`

## 2. Shape & Elevation

- Cards: **24px** radius, white, soft shadow `0 4px 20px rgb(0 0 0 / 0.08)`
- Buttons: **20px** radius, "3D press" style — solid bottom border 4px in a
  darker shade, translates down 2px on press (`active:translate-y-0.5
  active:border-b-2`). This single detail sells the game feel.
- Chips/pills: fully rounded (`9999px`).

## 3. Typography

- Font: **Baloo 2** (rounded, friendly, supports Indonesian) with system
  fallback; self-hosted via `next/font` for performance.
- Scale: Display 28–32px (bold 800) · Title 20–24px · Body 16px · Caption
  13px. Numbers (XP, timer) always extra-bold.

## 4. Iconography & Imagery

- Emoji-first for content imagery (🕌 📖 🧕 🤲) rendered large (72–96px) —
  zero network cost, universally cute.
- UI icons: inline SVG (lucide-style), 24px, stroke 2.5 for chunky feel.
- Answer buttons carry Kahoot shapes: ▲ ◆ ● ■ (color-blind safe).

## 5. Motion (Framer Motion)

| Moment | Animation |
|---|---|
| Screen enter | fade + 12px slide-up, 250ms, easeOut, staggered children 60ms |
| Button press | scale 0.96 + 3D border collapse |
| Correct answer | confetti burst (canvas), star burst scale 0→1.2→1 spring, "+10 XP" floats up & fades |
| Combo | 🔥 counter pops (spring scale 1.4→1) |
| Wrong answer | card gentle shake 6px ×3, then Barakah slides in from bottom |
| Timer last 3s | ring pulses red, subtle tick scale |
| XP bar | width spring animation; on level-up: full-screen radial burst |
| Map path | dashed path draws in; current world bounces subtly (y ±4px loop) |
| Reduced motion | respect `prefers-reduced-motion`: fades only |

## 6. Layout

- Mobile-first, max content width **480px** centered (phone-frame look on
  desktop with the soft gradient bleeding full-bleed).
- Bottom nav: 64px + safe-area inset, 4 items, active item: filled icon +
  emerald pill.
- Touch targets ≥ 48×48px everywhere; quiz answer buttons ≥ 72px tall.

## 7. Component Inventory (shadcn/ui-style, hand-rolled where lighter)

`GameButton` (3D press, variants: primary/gold/sky/purple/answer-{r,b,g,y}) ·
`Card` · `ProgressBar` (XP) · `TimerRing` (SVG circle) · `Hearts` ·
`ComboFlame` · `StatChip` (⭐/XP/🔥) · `BottomNav` · `Mascot` (SVG Barakah,
5 poses) · `Confetti` · `Modal/Sheet` · `BadgeMedal` · `AvatarView`
(avatar + equipped accessory + frame) · `MissionCard` · `WorldNode` ·
`LeaderboardRow`.

## 8. Low-Fidelity Wireframes

```
 LOGIN                 HOME                    ADVENTURE MAP          QUIZ
┌───────────┐   ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│   🌙✨     │   │ (🧕) Assalamu'   │   │  Peta Petualangan│   │ 8/20  (⏱10)  ❤️❤️❤️│
│  Muslim   │   │  alaikum, Aisyah │   │        ┌──🔒──┐  │   │ ┌──────────────┐ │
│ Quiz Race │   │ Lv2 ▓▓▓░░ 450 XP │   │        │World4│  │   │ │     🕌       │ │
│           │   │ ⭐128    🔥 3 hari │   │   ┌──📖──┐╱    │   │ │ Masjid apakah│ │
│  [Barakah]│   │ ┌──────────────┐ │   │   │Madrasah│     │   │ │   ini?       │ │
│  "Hai aku │   │ │▶ MAIN        │ │   │   └───╲───┘     │   │ └──────────────┘ │
│  Barakah!"│   │ │ Ayo bermain! │ │   │  ┌──🕌──┐       │   │ ┌▲ Nabawi ──────┐ │
│           │   │ └──────────────┘ │   │  │Masjid │       │   │ ┌◆ Haram ───────┐ │
│ [G Google]│   │ Lanjutkan: Wudhu │   │  └──╲────┘       │   │ ┌● Istiqlal ────┐ │
│ [✉ Email ]│   │ Misi Harian ──── │   │ ┌──🏡──┐         │   │ ┌■ Al-Aqsa ─────┐ │
│           │   │ ▢ Main 1 kuis ⭐5 │   │ │ Desa │ START   │   │    combo x3 🔥   │
└───────────┘   │ ▢ Jawab 20 ⭐10  │   │ └──────┘         │   └──────────────────┘
                │ 🏆 Papan Peringkat│   └──────────────────┘
                ├──────────────────┤          RESULT               SHOP
                │ 🏠  🗺️  🎁  👤   │   ┌──────────────────┐   ┌──────────────────┐
                └──────────────────┘   │   🎉 Hebat! 🎉   │   │ Toko Hadiah ⭐128 │
                                       │   [Barakah 🎊]   │   │ [Avatar][Aksesori]│
 PROFILE              LEADERBOARD      │   17/20 benar    │   │ ┌────┐ ┌────┐    │
┌───────────┐   ┌──────────────────┐   │   +275 XP ⭐+17  │   │ │🧢  │ │🧕  │    │
│  (🧕)      │   │ [Global][Mingguan]│  │   combo max x6  │   │ │Peci│ │Hijab│   │
│  Aisyah   │   │ 🥇 Ali      1250 │   │ ▓▓▓▓░ Level 2   │   │ │⭐300│ │⭐300│   │
│ Anak      │   │ 🥈 Fatimah  1180 │   │ ┌─────────────┐ │   │ └────┘ └────┘    │
│ Shalih    │   │ 🥉 Hasan    1100 │   │ │ MAIN LAGI   │ │   │ [Beli] → equip   │
│ ⭐128 1450XP│  │ 4  Zain     1050 │   │ └─────────────┘ │   └──────────────────┘
│ Lencana:  │   │ …                │   │  Kembali ke Peta │
│ 🏅🏅⬜⬜⬜  │   └──────────────────┘   └──────────────────┘
│ Statistik │
└───────────┘
```

High-fidelity reference: `/mnt/c/Api/rujukan_gambar.png` (project brief) —
purple quiz screens, emerald CTAs, gold currency, rounded white cards,
mascot bottom-left, Kahoot-color answer bars.
