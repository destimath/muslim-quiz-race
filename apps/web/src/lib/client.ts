"use client";

import { apiClient } from "./api-client";
import { demoClient, isDemoActive } from "./demo-client";
import { getSupabase, supabaseConfigured } from "./supabase";
import type { GameClient } from "./types";

export function getClient(): GameClient {
  if (isDemoActive() || !supabaseConfigured) return demoClient;
  return apiClient;
}

/** true when someone (Supabase session or demo guest) is signed in */
export async function isAuthenticated(): Promise<boolean> {
  if (isDemoActive()) return true;
  const supabase = getSupabase();
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return Boolean(data.session);
}

export async function signOut() {
  const { stopDemo } = await import("./demo-client");
  stopDemo();
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
}
