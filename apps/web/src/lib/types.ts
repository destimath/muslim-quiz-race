import type {
  AnswerRecord,
  BadgeDef,
  LevelDef,
  MissionDef,
  QuestionDef,
  QuizResultSummary,
} from "@mqr/shared";

export interface ProfileBadge extends BadgeDef {
  unlocked: boolean;
}

export interface Profile {
  id: string;
  username: string;
  avatarKey: string;
  accessoryKey: string | null;
  backgroundKey: string | null;
  frameKey: string | null;
  xp: number;
  stars: number;
  streak: number;
  level: number;
  levelName: string;
  levelProgress: number;
  nextLevelXp: number | null;
  badges: ProfileBadge[];
  ownedItemIds: string[];
  stats: {
    quizzesPlayed: number;
    totalCorrect: number;
    totalAnswered: number;
    bestCombo: number;
    perfectQuizzes: number;
  };
}

export interface TopicProgress {
  id: string;
  name: string;
  emoji: string;
  description: string;
  plays: number;
  bestScore: number;
}

export interface WorldView {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  order: number;
  locked: boolean;
  topics: TopicProgress[];
}

export interface WorldsResponse {
  worlds: WorldView[];
  lockedWorlds: readonly { id: string; order: number; name: string; emoji: string }[];
}

export interface QuizPayload {
  sessionId: string;
  topic: { id: string; name: string; emoji: string };
  config: { questionsPerQuiz: number; secondsPerQuestion: number; hearts: number };
  questions: QuestionDef[];
}

export interface MissionTick {
  missionId: string;
  progress: number;
  target: number;
  completed: boolean;
}

export interface SubmitResult extends QuizResultSummary {
  streak: number;
  totalXp: number;
  level: number;
  levelName: string;
  levelUp: LevelDef | null;
  newBadges: BadgeDef[];
  missionTicks: MissionTick[];
}

export interface ShopItemView {
  id: string;
  category: string;
  name: string;
  emoji: string;
  price: number;
  value?: string | null;
  owned: boolean;
  equipped: boolean;
}

export interface ShopResponse {
  stars: number;
  items: ShopItemView[];
}

export interface MissionView extends MissionDef {
  progress: number;
  claimed: boolean;
  completed: boolean;
}

export interface MissionsResponse {
  day: string;
  missions: MissionView[];
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatarKey: string;
  frameKey: string | null;
  xp: number;
  level: number;
  isMe: boolean;
}

export interface LeaderboardResponse {
  scope: "global" | "weekly";
  entries: LeaderboardEntry[];
  me: { rank?: number; xp: number };
}

export interface GameClient {
  getMe(): Promise<Profile>;
  updateMe(dto: { username?: string; avatarKey?: string }): Promise<Profile>;
  getWorlds(): Promise<WorldsResponse>;
  startQuiz(topicId: string): Promise<QuizPayload>;
  submitQuiz(sessionId: string, answers: AnswerRecord[]): Promise<SubmitResult>;
  getShop(): Promise<ShopResponse>;
  buyItem(itemId: string): Promise<ShopResponse>;
  equipItem(itemId: string): Promise<ShopResponse>;
  getMissions(): Promise<MissionsResponse>;
  claimMission(missionId: string): Promise<{ rewardXp: number; rewardStars: number }>;
  getLeaderboard(scope: "global" | "weekly"): Promise<LeaderboardResponse>;
}
