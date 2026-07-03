"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MusicStore {
  enabled: boolean;
  toggle: () => void;
}

export const useMusic = create<MusicStore>()(
  persist(
    (set) => ({
      enabled: true,
      toggle: () => set((s) => ({ enabled: !s.enabled })),
    }),
    { name: "mqr-music" }
  )
);
