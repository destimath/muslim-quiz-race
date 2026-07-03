"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { getClient } from "@/lib/client";
import type { WorldsResponse, WorldView } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { GameButton } from "@/components/ui/GameButton";
import { Mascot } from "@/components/game/Mascot";

const WORLD_COLORS: Record<string, string> = {
  desa: "from-emerald-300 to-emerald-500",
  masjid: "from-sky-300 to-sky-500",
  madrasah: "from-violet-300 to-violet-500",
};

export default function AdventurePage() {
  const [data, setData] = useState<WorldsResponse | null>(null);
  const [selected, setSelected] = useState<WorldView | null>(null);

  useEffect(() => {
    getClient().getWorlds().then(setData).catch(() => {});
  }, []);

  // Bottom-up like a real adventure trail: World 1 at the bottom
  const nodes = data ? [...data.worlds].sort((a, b) => b.order - a.order) : [];

  return (
    <main className="px-4 pt-6">
      <h1 className="text-center text-2xl font-extrabold text-slate-800">
        🗺️ Peta Petualangan
      </h1>
      <p className="mb-4 text-center text-sm font-bold text-slate-500">
        Pilih dunia dan mulai petualanganmu!
      </p>

      <div className="relative flex flex-col items-center gap-6 pb-8">
        {/* Winding dashed trail */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
          aria-hidden
        >
          <path
            d="M50 0 C 15 15, 85 30, 50 45 C 15 60, 85 75, 50 92"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeDasharray="4 5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Locked teaser worlds on top */}
        {data?.lockedWorlds
          .slice()
          .sort((a, b) => b.order - a.order)
          .map((w, i) => (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`relative w-56 ${i % 2 ? "self-start ml-4" : "self-end mr-4"}`}
            >
              <Card className="flex items-center gap-3 bg-white/60 py-3 grayscale">
                <span className="text-3xl" aria-hidden>{w.emoji}</span>
                <div className="flex-1">
                  <p className="font-extrabold text-slate-500">{w.name}</p>
                  <p className="text-xs font-bold text-slate-400">Segera hadir</p>
                </div>
                <span className="text-xl" aria-label="Terkunci">🔒</span>
              </Card>
            </motion.div>
          ))}

        {nodes.map((world, i) => (
          <motion.button
            key={world.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setSelected(world)}
            className={`relative w-64 text-left ${
              i % 2 ? "self-end mr-2" : "self-start ml-2"
            }`}
          >
            <Card
              className={`bg-gradient-to-br ${WORLD_COLORS[world.id] ?? "from-slate-200 to-slate-400"} text-white`}
            >
              <div className="flex items-center gap-3">
                <motion.span
                  className="text-4xl drop-shadow"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.3 }}
                  aria-hidden
                >
                  {world.emoji}
                </motion.span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white/80">
                    Dunia {world.order}
                  </p>
                  <p className="truncate text-lg font-extrabold drop-shadow-sm">
                    {world.name}
                  </p>
                </div>
              </div>
              <p className="mt-1 text-xs font-bold text-white/90">
                {world.tagline}
              </p>
              <div className="mt-2 flex gap-2">
                {world.topics.map((t) => (
                  <span
                    key={t.id}
                    className="rounded-full bg-white/25 px-2.5 py-0.5 text-xs font-extrabold"
                  >
                    {t.emoji} {t.plays > 0 ? `${t.bestScore}/20` : "Baru"}
                  </span>
                ))}
              </div>
            </Card>
            {world.order === 1 && (
              <span className="absolute -left-1 -top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-extrabold text-white shadow-pop">
                MULAI DI SINI
              </span>
            )}
          </motion.button>
        ))}

        <div className="self-start">
          <Mascot pose="guide" size={80} />
        </div>
      </div>

      {/* Topic picker sheet */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[480px] rounded-t-[28px] bg-white p-5 pb-10"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200" />
              <h2 className="text-center text-xl font-extrabold text-slate-800">
                {selected.emoji} {selected.name}
              </h2>
              <p className="mb-4 text-center text-sm font-bold text-slate-500">
                {selected.tagline}
              </p>
              <div className="flex flex-col gap-3">
                {selected.topics.map((t) => (
                  <Link key={t.id} href={`/quiz/${t.id}`} className="block">
                    <Card className="flex items-center gap-3 border-2 border-slate-100 py-3">
                      <span className="text-3xl" aria-hidden>{t.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-slate-700">{t.name}</p>
                        <p className="truncate text-xs font-bold text-slate-400">
                          {t.plays > 0
                            ? `Terbaik: ${t.bestScore}/20 · ${t.plays}x main`
                            : t.description}
                        </p>
                      </div>
                      <GameButton size="md" className="px-4">
                        Main
                      </GameButton>
                    </Card>
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
