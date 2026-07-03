import { LEVELS, QUIZ_CONFIG, STAR_RULES, XP_RULES } from "./constants";
import type { LevelDef, QuizResultSummary } from "./types";

export interface ScoredAnswer {
  correct: boolean;
}

/**
 * Pure scoring engine — the single source of truth for XP/star math.
 * Used by the API on submit and by the web app in demo mode + for
 * optimistic in-quiz animations.
 */
export function scoreQuiz(
  answers: ScoredAnswer[],
  totalQuestions: number = QUIZ_CONFIG.questionsPerQuiz
): QuizResultSummary {
  let xp = 0;
  let stars = 0;
  let combo = 0;
  let maxCombo = 0;
  let correctCount = 0;

  for (const a of answers) {
    if (a.correct) {
      correctCount += 1;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      xp += XP_RULES.correctAnswer;
      if (combo >= 2) xp += XP_RULES.comboBonus;
      stars += STAR_RULES.correctAnswer;
    } else {
      combo = 0;
    }
  }

  const wrongCount = answers.length - correctCount;
  const heartsLeft = Math.max(0, QUIZ_CONFIG.hearts - wrongCount);
  const perfect = correctCount === totalQuestions;
  if (perfect) stars += STAR_RULES.perfectBonus;

  // Finish bonus: awarded for completing the run (even if hearts ran out,
  // the child still "finished" their attempt — no punishment).
  xp += XP_RULES.finishBonus;

  return {
    correctCount,
    wrongCount,
    totalQuestions,
    answeredCount: answers.length,
    maxCombo,
    perfect,
    xpEarned: xp,
    starsEarned: stars,
    heartsLeft,
  };
}

export function levelForXp(xp: number): LevelDef {
  let current = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.minXp) current = l;
  }
  return current;
}

export function nextLevel(xp: number): LevelDef | null {
  const current = levelForXp(xp);
  return LEVELS.find((l) => l.level === current.level + 1) ?? null;
}

/** Progress 0..1 toward the next level (1 when max level reached) */
export function levelProgress(xp: number): number {
  const current = levelForXp(xp);
  const next = nextLevel(xp);
  if (!next) return 1;
  return Math.min(1, (xp - current.minXp) / (next.minXp - current.minXp));
}

/** XP gained by a single answer, for in-quiz fly-up animations */
export function xpForAnswer(correct: boolean, comboAfter: number): number {
  if (!correct) return 0;
  return XP_RULES.correctAnswer + (comboAfter >= 2 ? XP_RULES.comboBonus : 0);
}

/**
 * Streak update: same day → unchanged; consecutive day → +1; gap → reset to 1.
 * Dates compared in the player's local day (Asia/Jakarta on the server).
 */
export function nextStreak(
  lastPlayedDay: string | null,
  todayDay: string,
  currentStreak: number
): number {
  if (!lastPlayedDay) return 1;
  if (lastPlayedDay === todayDay) return Math.max(1, currentStreak);
  const last = new Date(lastPlayedDay + "T00:00:00Z").getTime();
  const today = new Date(todayDay + "T00:00:00Z").getTime();
  const diffDays = Math.round((today - last) / 86_400_000);
  return diffDays === 1 ? currentStreak + 1 : 1;
}

/** yyyy-mm-dd in a given IANA timezone */
export function dayKey(date: Date, timeZone = "Asia/Jakarta"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Deterministic shuffle so server & client can agree when needed */
export function shuffle<T>(items: T[], seed?: number): T[] {
  const arr = [...items];
  let s = seed ?? Math.floor(Math.random() * 2 ** 31);
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
