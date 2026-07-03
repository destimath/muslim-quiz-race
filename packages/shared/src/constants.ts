import type {
  BadgeDef,
  LevelDef,
  MissionDef,
  RewardItemDef,
  WorldDef,
} from "./types";

export const QUIZ_CONFIG = {
  questionsPerQuiz: 20,
  secondsPerQuestion: 10,
  hearts: 3,
} as const;

export const XP_RULES = {
  correctAnswer: 10,
  comboBonus: 5,
  finishBonus: 100,
} as const;

export const STAR_RULES = {
  correctAnswer: 1,
  perfectBonus: 20,
} as const;

export const LEVELS: LevelDef[] = [
  { level: 1, name: "Santri Baru", minXp: 0 },
  { level: 2, name: "Rajin Belajar", minXp: 500 },
  { level: 3, name: "Anak Shalih", minXp: 1500 },
  { level: 4, name: "Penjelajah Masjid", minXp: 3000 },
  { level: 5, name: "Pecinta Qur'an", minXp: 5000 },
];

export const WORLDS: WorldDef[] = [
  {
    id: "desa",
    order: 1,
    name: "Desa Muslim",
    emoji: "🏡",
    tagline: "Belajar adab dan doa sehari-hari",
    locked: false,
    topics: [
      {
        id: "adab",
        worldId: "desa",
        name: "Adab Sehari-hari",
        emoji: "🤝",
        description: "Sopan santun anak muslim",
      },
      {
        id: "doa",
        worldId: "desa",
        name: "Doa Harian",
        emoji: "🤲",
        description: "Doa-doa pendek setiap hari",
      },
    ],
  },
  {
    id: "masjid",
    order: 2,
    name: "Masjid",
    emoji: "🕌",
    tagline: "Belajar wudhu dan shalat",
    locked: false,
    topics: [
      {
        id: "wudhu",
        worldId: "masjid",
        name: "Wudhu",
        emoji: "💧",
        description: "Cara bersuci sebelum shalat",
      },
      {
        id: "shalat",
        worldId: "masjid",
        name: "Shalat",
        emoji: "🧎",
        description: "Gerakan dan bacaan shalat",
      },
    ],
  },
  {
    id: "madrasah",
    order: 3,
    name: "Madrasah",
    emoji: "📖",
    tagline: "Belajar huruf hijaiyah dan Al-Qur'an",
    locked: false,
    topics: [
      {
        id: "hijaiyah",
        worldId: "madrasah",
        name: "Hijaiyah",
        emoji: "✏️",
        description: "Mengenal huruf Al-Qur'an",
      },
      {
        id: "quran",
        worldId: "madrasah",
        name: "Al-Qur'an Dasar",
        emoji: "📖",
        description: "Mengenal kitab suci kita",
      },
    ],
  },
];

/** Teaser worlds shown locked on the map — no content in MVP */
export const LOCKED_WORLDS = [
  { id: "gurun", order: 4, name: "Gurun Hikmah", emoji: "🏜️" },
  { id: "makkah", order: 5, name: "Kota Makkah", emoji: "🕋" },
] as const;

export const BADGES: BadgeDef[] = [
  {
    id: "rajin-belajar",
    name: "Rajin Belajar",
    emoji: "📚",
    description: "Bermain 3 hari berturut-turut",
  },
  {
    id: "ahli-wudhu",
    name: "Ahli Wudhu",
    emoji: "💧",
    description: "Jawab benar 18+ soal di kuis Wudhu",
  },
  {
    id: "pecinta-quran",
    name: "Pecinta Qur'an",
    emoji: "📖",
    description: "Selesaikan 5 kuis di dunia Madrasah",
  },
  {
    id: "anak-shalih",
    name: "Anak Shalih",
    emoji: "🌟",
    description: "Capai Level 3",
  },
  {
    id: "penjelajah-masjid",
    name: "Penjelajah Masjid",
    emoji: "🕌",
    description: "Mainkan semua topik di dunia Masjid",
  },
];

export const MISSION_POOL: MissionDef[] = [
  {
    id: "play-1",
    type: "play_quizzes",
    title: "Main 1 kuis",
    emoji: "🎮",
    target: 1,
    rewardXp: 50,
    rewardStars: 5,
  },
  {
    id: "play-3",
    type: "play_quizzes",
    title: "Main 3 kuis",
    emoji: "🏆",
    target: 3,
    rewardXp: 150,
    rewardStars: 15,
  },
  {
    id: "correct-20",
    type: "correct_answers",
    title: "Jawab 20 soal dengan benar",
    emoji: "✅",
    target: 20,
    rewardXp: 100,
    rewardStars: 10,
  },
  {
    id: "combo-5",
    type: "reach_combo",
    title: "Dapatkan combo x5",
    emoji: "🔥",
    target: 5,
    rewardXp: 80,
    rewardStars: 8,
  },
  {
    id: "no-heart",
    type: "no_heart_lost",
    title: "Selesaikan kuis tanpa kehilangan hati",
    emoji: "❤️",
    target: 1,
    rewardXp: 120,
    rewardStars: 12,
  },
];

/** 3 missions per day, rotated deterministically by date */
export function missionsForDate(date: Date): MissionDef[] {
  const dayIndex = Math.floor(date.getTime() / 86_400_000);
  const pool = MISSION_POOL;
  const first = dayIndex % pool.length;
  return [0, 1, 2].map((i) => pool[(first + i * 2) % pool.length]);
}

export const DEFAULT_AVATAR = "avatar-boy-1";

export const SHOP_ITEMS: RewardItemDef[] = [
  // Avatars
  { id: "avatar-boy-1", category: "avatar", name: "Ali", emoji: "👦", price: 0 },
  { id: "avatar-girl-1", category: "avatar", name: "Aisyah", emoji: "👧", price: 0 },
  { id: "avatar-boy-2", category: "avatar", name: "Umar", emoji: "🧒", price: 150 },
  { id: "avatar-cat", category: "avatar", name: "Kucing Oren", emoji: "🐱", price: 300 },
  { id: "avatar-lion", category: "avatar", name: "Singa Pemberani", emoji: "🦁", price: 400 },
  { id: "avatar-panda", category: "avatar", name: "Panda Lucu", emoji: "🐼", price: 400 },
  // Accessories
  { id: "peci-hijau", category: "accessory", name: "Peci Hijau", emoji: "🧢", price: 200 },
  { id: "hijab-ungu", category: "accessory", name: "Hijab Ungu", emoji: "🧕", price: 200 },
  { id: "sorban", category: "accessory", name: "Sorban Putih", emoji: "👳", price: 350 },
  { id: "kacamata", category: "accessory", name: "Kacamata Pintar", emoji: "🤓", price: 250 },
  // Backgrounds
  {
    id: "bg-masjid",
    category: "background",
    name: "Latar Masjid",
    emoji: "🕌",
    price: 250,
    value: "linear-gradient(160deg,#a7f3d0,#38bdf8)",
  },
  {
    id: "bg-malam",
    category: "background",
    name: "Langit Malam",
    emoji: "🌙",
    price: 250,
    value: "linear-gradient(160deg,#6d28d9,#1e3a8a)",
  },
  {
    id: "bg-gurun",
    category: "background",
    name: "Gurun Emas",
    emoji: "🏜️",
    price: 300,
    value: "linear-gradient(160deg,#fde68a,#f59e0b)",
  },
  // Frames
  { id: "frame-emas", category: "frame", name: "Bingkai Emas", emoji: "🥇", price: 500 },
  { id: "frame-bintang", category: "frame", name: "Bingkai Bintang", emoji: "⭐", price: 350 },
  { id: "frame-pelangi", category: "frame", name: "Bingkai Pelangi", emoji: "🌈", price: 450 },
];

export const REWARD_CATEGORY_LABELS: Record<string, string> = {
  avatar: "Avatar",
  accessory: "Aksesori",
  background: "Latar",
  frame: "Bingkai",
};

export function findTopic(topicId: string) {
  for (const world of WORLDS) {
    const topic = world.topics.find((t) => t.id === topicId);
    if (topic) return { world, topic };
  }
  return null;
}
