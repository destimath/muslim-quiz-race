"use client";

import { create } from "zustand";
import { getClient } from "@/lib/client";
import type { Profile } from "@/lib/types";

interface PlayerStore {
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setProfile: (p: Profile) => void;
}

export const usePlayer = create<PlayerStore>((set) => ({
  profile: null,
  loading: false,
  refresh: async () => {
    set({ loading: true });
    try {
      const profile = await getClient().getMe();
      set({ profile, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  setProfile: (profile) => set({ profile }),
}));
