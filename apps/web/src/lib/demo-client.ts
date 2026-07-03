"use client";

import {
  AnswerRecord,
  BADGES,
  DEFAULT_AVATAR,
  LOCKED_WORLDS,
  MISSION_POOL,
  QUIZ_CONFIG,
  SHOP_ITEMS,
  WORLDS,
  dayKey,
  levelForXp,
  levelProgress,
  missionsForDate,
  nextLevel,
  nextStreak,
  questionsForTopic,
  scoreQuiz,
  shuffle,
  type TopicId,
} from "@mqr/shared";
import type {
  GameClient,
  LeaderboardResponse,
  MissionsResponse,
  Profile,
  QuizPayload,
  ShopResponse,
  SubmitResult,
  WorldsResponse,
} from "./types";

/**
 * Demo mode: the whole game running client-side against localStorage,
 * using the exact same shared rules engine as the API. Used when Supabase
 * env vars are not configured (local dev / instant preview).
 */

const KEY = "mqr-demo-v1";
const ACTIVE_KEY = "mqr-demo-active";

interface DemoState {
  username: string;
  avatarKey: string;
  accessoryKey: string | null;
  backgroundKey: string | null;
  frameKey: string | null;
  xp: number;
  stars: number;
  streak: number;
  lastPlayedDay: string | null;
  bestCombo: number;
  perfectQuizzes: number;
  totalCorrect: number;
  totalAnswered: number;
  quizzesPlayed: number;
  badges: string[];
  owned: string[];
  /** day -> missionId -> progress/claimed */
  missions: Record<string, Record<string, { progress: number; claimed: boolean }>>;
  topicPlays: Record<string, { plays: number; best: number }>;
  sessions: Record<string, { topicId: string; questionIds: string[] }>;
  weeklyXp: number;
}

function fresh(username: string): DemoState {
  return {
    username,
    avatarKey: DEFAULT_AVATAR,
    accessoryKey: null,
    backgroundKey: null,
    frameKey: null,
    xp: 0,
    stars: 0,
    streak: 0,
    lastPlayedDay: null,
    bestCombo: 0,
    perfectQuizzes: 0,
    totalCorrect: 0,
    totalAnswered: 0,
    quizzesPlayed: 0,
    badges: [],
    owned: [],
    missions: {},
    topicPlays: {},
    sessions: {},
    weeklyXp: 0,
  };
}

function load(): DemoState {
  if (typeof window === "undefined") return fresh("Tamu");
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh("Tamu"), ...JSON.parse(raw) };
  } catch {
    /* corrupted → reset */
  }
  return fresh("Tamu");
}

function save(state: DemoState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function isDemoActive(): boolean {
  return typeof window !== "undefined" && localStorage.getItem(ACTIVE_KEY) === "1";
}

export function startDemo(username: string) {
  const state = load();
  state.username = username || state.username || "Tamu";
  save(state);
  localStorage.setItem(ACTIVE_KEY, "1");
}

export function stopDemo() {
  localStorage.removeItem(ACTIVE_KEY);
}

function toProfile(s: DemoState): Profile {
  const level = levelForXp(s.xp);
  return {
    id: "demo",
    username: s.username,
    avatarKey: s.avatarKey,
    accessoryKey: s.accessoryKey,
    backgroundKey: s.backgroundKey,
    frameKey: s.frameKey,
    xp: s.xp,
    stars: s.stars,
    streak: s.streak,
    level: level.level,
    levelName: level.name,
    levelProgress: levelProgress(s.xp),
    nextLevelXp: nextLevel(s.xp)?.minXp ?? null,
    badges: BADGES.map((b) => ({ ...b, unlocked: s.badges.includes(b.id) })),
    ownedItemIds: s.owned,
    stats: {
      quizzesPlayed: s.quizzesPlayed,
      totalCorrect: s.totalCorrect,
      totalAnswered: s.totalAnswered,
      bestCombo: s.bestCombo,
      perfectQuizzes: s.perfectQuizzes,
    },
  };
}

const BOTS = [
  { username: "Ali", xp: 1250 },
  { username: "Fatimah", xp: 1180 },
  { username: "Hasan", xp: 1100 },
  { username: "Zain", xp: 1050 },
  { username: "Aisyah", xp: 950 },
  { username: "Yusuf", xp: 900 },
  { username: "Khadijah", xp: 780 },
  { username: "Umar", xp: 640 },
  { username: "Zahra", xp: 510 },
  { username: "Bilal", xp: 350 },
];

export const demoClient: GameClient = {
  async getMe() {
    return toProfile(load());
  },

  async updateMe(dto) {
    const s = load();
    if (dto.username) s.username = dto.username.slice(0, 16);
    if (dto.avatarKey) s.avatarKey = dto.avatarKey;
    save(s);
    return toProfile(s);
  },

  async getWorlds(): Promise<WorldsResponse> {
    const s = load();
    return {
      worlds: WORLDS.map((w) => ({
        id: w.id,
        name: w.name,
        emoji: w.emoji,
        tagline: w.tagline,
        order: w.order,
        locked: w.locked,
        topics: w.topics.map((t) => ({
          id: t.id,
          name: t.name,
          emoji: t.emoji,
          description: t.description,
          plays: s.topicPlays[t.id]?.plays ?? 0,
          bestScore: s.topicPlays[t.id]?.best ?? 0,
        })),
      })),
      lockedWorlds: LOCKED_WORLDS,
    };
  },

  async startQuiz(topicId): Promise<QuizPayload> {
    const s = load();
    const found = WORLDS.flatMap((w) => w.topics).find((t) => t.id === topicId);
    if (!found) throw new Error("Topik tidak ditemukan");
    const picked = shuffle(questionsForTopic(topicId as TopicId)).slice(
      0,
      QUIZ_CONFIG.questionsPerQuiz
    );
    const sessionId = `demo-${Date.now()}`;
    s.sessions[sessionId] = { topicId, questionIds: picked.map((q) => q.id) };
    save(s);
    return {
      sessionId,
      topic: { id: found.id, name: found.name, emoji: found.emoji },
      config: QUIZ_CONFIG,
      questions: picked,
    };
  },

  async submitQuiz(sessionId, answers: AnswerRecord[]): Promise<SubmitResult> {
    const s = load();
    const session = s.sessions[sessionId];
    if (!session) throw new Error("Sesi tidak ditemukan");
    delete s.sessions[sessionId];

    const bank = questionsForTopic(session.topicId as TopicId);
    const byId = new Map(bank.map((q) => [q.id, q]));

    const scored: { correct: boolean }[] = [];
    let wrong = 0;
    for (const qid of session.questionIds) {
      const a = answers.find((x) => x.questionId === qid);
      if (!a) break;
      const q = byId.get(qid);
      const correct = !!q && !a.timedOut && a.answerIndex === q.correctIndex;
      scored.push({ correct });
      if (!correct && ++wrong >= QUIZ_CONFIG.hearts) break;
    }

    const result = scoreQuiz(scored, session.questionIds.length);
    const today = dayKey(new Date());
    const levelBefore = levelForXp(s.xp);

    s.streak = nextStreak(s.lastPlayedDay, today, s.streak);
    s.lastPlayedDay = today;
    s.xp += result.xpEarned;
    s.weeklyXp += result.xpEarned;
    s.stars += result.starsEarned;
    s.quizzesPlayed += 1;
    s.totalCorrect += result.correctCount;
    s.totalAnswered += result.answeredCount;
    s.bestCombo = Math.max(s.bestCombo, result.maxCombo);
    if (result.perfect) s.perfectQuizzes += 1;
    const tp = s.topicPlays[session.topicId] ?? { plays: 0, best: 0 };
    s.topicPlays[session.topicId] = {
      plays: tp.plays + 1,
      best: Math.max(tp.best, result.correctCount),
    };

    // Daily missions
    const dayMissions = (s.missions[today] ??= {});
    const missionTicks = missionsForDate(new Date()).map((m) => {
      const row = (dayMissions[m.id] ??= { progress: 0, claimed: false });
      if (m.type === "play_quizzes") row.progress = Math.min(m.target, row.progress + 1);
      if (m.type === "correct_answers")
        row.progress = Math.min(m.target, row.progress + result.correctCount);
      if (m.type === "reach_combo")
        row.progress = Math.max(row.progress, result.maxCombo);
      if (
        m.type === "no_heart_lost" &&
        result.heartsLeft === QUIZ_CONFIG.hearts &&
        result.answeredCount === result.totalQuestions
      ) {
        row.progress = Math.min(m.target, row.progress + 1);
      }
      return {
        missionId: m.id,
        progress: row.progress,
        target: m.target,
        completed: row.progress >= m.target,
      };
    });

    // Badges
    const levelAfter = levelForXp(s.xp);
    const unlocked: string[] = [];
    const award = (id: string, cond: boolean) => {
      if (cond && !s.badges.includes(id)) {
        s.badges.push(id);
        unlocked.push(id);
      }
    };
    award("rajin-belajar", s.streak >= 3);
    award(
      "ahli-wudhu",
      session.topicId === "wudhu" && result.correctCount >= 18
    );
    award("anak-shalih", levelAfter.level >= 3);
    const madrasahPlays =
      (s.topicPlays["hijaiyah"]?.plays ?? 0) + (s.topicPlays["quran"]?.plays ?? 0);
    award("pecinta-quran", madrasahPlays >= 5);
    award(
      "penjelajah-masjid",
      (s.topicPlays["wudhu"]?.plays ?? 0) > 0 &&
        (s.topicPlays["shalat"]?.plays ?? 0) > 0
    );

    save(s);

    return {
      ...result,
      streak: s.streak,
      totalXp: s.xp,
      level: levelAfter.level,
      levelName: levelAfter.name,
      levelUp: levelAfter.level > levelBefore.level ? levelAfter : null,
      newBadges: BADGES.filter((b) => unlocked.includes(b.id)),
      missionTicks,
    };
  },

  async getShop(): Promise<ShopResponse> {
    const s = load();
    const equipped = new Set(
      [s.avatarKey, s.accessoryKey, s.backgroundKey, s.frameKey].filter(Boolean)
    );
    return {
      stars: s.stars,
      items: SHOP_ITEMS.map((i) => ({
        ...i,
        owned: s.owned.includes(i.id) || i.price === 0,
        equipped: equipped.has(i.id),
      })),
    };
  },

  async buyItem(itemId): Promise<ShopResponse> {
    const s = load();
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) throw new Error("Barang tidak ditemukan");
    if (s.owned.includes(itemId) || item.price === 0)
      throw new Error("Sudah dimiliki");
    if (s.stars < item.price) throw new Error("Bintang Ilmu belum cukup");
    s.stars -= item.price;
    s.owned.push(itemId);
    save(s);
    return demoClient.equipItem(itemId);
  },

  async equipItem(itemId): Promise<ShopResponse> {
    const s = load();
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) throw new Error("Barang tidak ditemukan");
    if (item.price > 0 && !s.owned.includes(itemId))
      throw new Error("Belum dimiliki");
    if (item.category === "avatar") s.avatarKey = itemId;
    if (item.category === "accessory") s.accessoryKey = itemId;
    if (item.category === "background") s.backgroundKey = itemId;
    if (item.category === "frame") s.frameKey = itemId;
    save(s);
    return demoClient.getShop();
  },

  async getMissions(): Promise<MissionsResponse> {
    const s = load();
    const day = dayKey(new Date());
    const rows = s.missions[day] ?? {};
    return {
      day,
      missions: missionsForDate(new Date()).map((m) => {
        const row = rows[m.id] ?? { progress: 0, claimed: false };
        return {
          ...m,
          progress: Math.min(m.target, row.progress),
          claimed: row.claimed,
          completed: row.progress >= m.target,
        };
      }),
    };
  },

  async claimMission(missionId) {
    const s = load();
    const day = dayKey(new Date());
    const def = MISSION_POOL.find((m) => m.id === missionId);
    const row = s.missions[day]?.[missionId];
    if (!def || !row || row.progress < def.target)
      throw new Error("Misi belum selesai");
    if (row.claimed) throw new Error("Hadiah sudah diambil");
    row.claimed = true;
    s.xp += def.rewardXp;
    s.stars += def.rewardStars;
    save(s);
    return { rewardXp: def.rewardXp, rewardStars: def.rewardStars };
  },

  async getLeaderboard(scope): Promise<LeaderboardResponse> {
    const s = load();
    const myXp = scope === "weekly" ? s.weeklyXp : s.xp;
    const all = [
      ...BOTS.map((b) => ({
        username: b.username,
        xp: scope === "weekly" ? Math.round(b.xp * 0.4) : b.xp,
        isMe: false,
      })),
      { username: s.username, xp: myXp, isMe: true },
    ].sort((a, b) => b.xp - a.xp);
    return {
      scope,
      entries: all.map((e, i) => ({
        rank: i + 1,
        userId: e.isMe ? "demo" : `bot-${e.username}`,
        username: e.username,
        avatarKey: e.isMe ? s.avatarKey : "avatar-boy-1",
        frameKey: e.isMe ? s.frameKey : null,
        xp: e.xp,
        level: levelForXp(e.xp).level,
        isMe: e.isMe,
      })),
      me: { rank: all.findIndex((e) => e.isMe) + 1, xp: myXp },
    };
  },
};
