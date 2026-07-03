export type WorldId = "desa" | "masjid" | "madrasah";

export type TopicId =
  | "adab"
  | "doa"
  | "wudhu"
  | "shalat"
  | "hijaiyah"
  | "quran";

export interface TopicDef {
  id: TopicId;
  worldId: WorldId;
  name: string;
  emoji: string;
  description: string;
}

export interface WorldDef {
  id: WorldId;
  order: number;
  name: string;
  emoji: string;
  tagline: string;
  locked: boolean;
  topics: TopicDef[];
}

export interface QuestionDef {
  id: string;
  topicId: TopicId;
  text: string;
  /** Emoji rendered large as the question image */
  image: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  /** One kid-friendly sentence, shown by Barakah on wrong answers */
  explanation: string;
}

/** Question as sent to the client — correct answer stripped */
export type QuizQuestion = Omit<QuestionDef, "correctIndex" | "explanation">;

export interface LevelDef {
  level: number;
  name: string;
  minXp: number;
}

export type BadgeId =
  | "rajin-belajar"
  | "ahli-wudhu"
  | "pecinta-quran"
  | "anak-shalih"
  | "penjelajah-masjid";

export interface BadgeDef {
  id: BadgeId;
  name: string;
  emoji: string;
  description: string;
}

export type MissionType =
  | "play_quizzes"
  | "correct_answers"
  | "reach_combo"
  | "no_heart_lost";

export interface MissionDef {
  id: string;
  type: MissionType;
  title: string;
  emoji: string;
  target: number;
  rewardXp: number;
  rewardStars: number;
}

export type RewardCategory = "avatar" | "accessory" | "background" | "frame";

export interface RewardItemDef {
  id: string;
  category: RewardCategory;
  name: string;
  emoji: string;
  price: number;
  /** for backgrounds: CSS gradient */
  value?: string;
}

export interface AnswerRecord {
  questionId: string;
  /** -1 when timed out */
  answerIndex: number;
  timedOut: boolean;
}

export interface QuizResultSummary {
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  answeredCount: number;
  maxCombo: number;
  perfect: boolean;
  xpEarned: number;
  starsEarned: number;
  heartsLeft: number;
}

export interface PlayerStats {
  quizzesPlayed: number;
  totalCorrect: number;
  totalAnswered: number;
  bestCombo: number;
  perfectQuizzes: number;
  quizzesPerTopic: Record<string, number>;
  bestScorePerTopic: Record<string, number>;
}
