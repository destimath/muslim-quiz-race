"use client";

import type { AnswerRecord } from "@mqr/shared";
import { getAccessToken } from "./supabase";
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

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(`${BASE}/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed (${res.status})`);
  }
  return res.json();
}

export const apiClient: GameClient = {
  getMe: () => call<Profile>("/me"),
  updateMe: (dto) =>
    call<Profile>("/me", { method: "PATCH", body: JSON.stringify(dto) }),
  getWorlds: () => call<WorldsResponse>("/worlds"),
  startQuiz: (topicId) => call<QuizPayload>(`/topics/${topicId}/quiz`),
  submitQuiz: (sessionId: string, answers: AnswerRecord[]) =>
    call<SubmitResult>("/quiz/submit", {
      method: "POST",
      body: JSON.stringify({ sessionId, answers }),
    }),
  getShop: () => call<ShopResponse>("/shop"),
  buyItem: (itemId) =>
    call<ShopResponse>("/shop/buy", {
      method: "POST",
      body: JSON.stringify({ itemId }),
    }),
  equipItem: (itemId) =>
    call<ShopResponse>("/shop/equip", {
      method: "POST",
      body: JSON.stringify({ itemId }),
    }),
  getMissions: () => call<MissionsResponse>("/missions/today"),
  claimMission: (missionId) =>
    call<{ rewardXp: number; rewardStars: number }>(
      `/missions/${missionId}/claim`,
      { method: "POST" }
    ),
  getLeaderboard: (scope) =>
    call<LeaderboardResponse>(`/leaderboard?scope=${scope}`),
};
