"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { MISSION_POOL } from "@mqr/shared";
import type { SubmitResult } from "@/lib/types";
import { usePlayer } from "@/store/player";
import { Card } from "@/components/ui/Card";
import { GameButton } from "@/components/ui/GameButton";
import { Confetti } from "@/components/game/Confetti";
import { Mascot } from "@/components/game/Mascot";

interface StoredResult {
  result: SubmitResult;
  topic: { id: string; name: string; emoji: string };
}

export default function ResultPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const [data, setData] = useState<StoredResult | null>(null);
  const [burst, setBurst] = useState(0);
  const refresh = usePlayer((s) => s.refresh);

  useEffect(() => {
    const raw = sessionStorage.getItem("mqr-last-result");
    if (raw) {
      setData(JSON.parse(raw));
      setTimeout(() => setBurst(1), 400);
      refresh();
    }
  }, [refresh]);

  if (!data) {
    return (
      <main data-screen="quiz" className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <Mascot pose="guide" size={100} />
        <Link href="/adventure">
          <GameButton>Kembali ke Peta</GameButton>
        </Link>
      </main>
    );
  }

  const { result, topic } = data;
  const great = result.correctCount >= result.totalQuestions * 0.7;
  const completedMissions = result.missionTicks.filter((t) => t.completed);

  return (
    <main
      data-screen="quiz"
      className="relative flex min-h-dvh flex-col items-center gap-4 px-5 pb-10 pt-10"
    >
      <Confetti burstKey={burst} />

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 150 }}
        className="flex flex-col items-center"
      >
        <Mascot pose={great ? "cheer" : "encourage"} size={120} />
        <h1 className="mt-2 text-3xl font-extrabold text-white drop-shadow">
          {result.perfect
            ? "Sempurna! 💯"
            : great
              ? "Hebat! 🎉"
              : "Bagus, terus berlatih! 💪"}
        </h1>
        <p className="font-bold text-violet-200">
          {topic.emoji} {topic.name}
        </p>
      </motion.div>

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="w-full"
      >
        <Card className="flex flex-col gap-4 p-5">
          <div className="text-center">
            <p className="text-5xl font-extrabold text-slate-800">
              {result.correctCount}
              <span className="text-2xl text-slate-400">
                /{result.totalQuestions}
              </span>
            </p>
            <p className="text-sm font-bold text-slate-400">jawaban benar</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              { label: "XP", value: `+${result.xpEarned}`, emoji: "⚡" },
              { label: "Bintang", value: `+${result.starsEarned}`, emoji: "⭐" },
              { label: "Combo", value: `x${result.maxCombo}`, emoji: "🔥" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 + i * 0.12, type: "spring" }}
                className="rounded-2xl bg-slate-50 py-3"
              >
                <p className="text-xl" aria-hidden>{s.emoji}</p>
                <p className="text-lg font-extrabold text-slate-800">{s.value}</p>
                <p className="text-[10px] font-bold text-slate-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {result.levelUp && (
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.6, type: "spring" }}
              className="rounded-2xl bg-gradient-to-r from-brand to-emerald-400 p-3 text-center text-white"
            >
              <p className="text-sm font-bold">🎊 NAIK LEVEL!</p>
              <p className="text-xl font-extrabold">
                Level {result.levelUp.level} — {result.levelUp.name}
              </p>
            </motion.div>
          )}

          {result.newBadges.map((b) => (
            <motion.div
              key={b.id}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.75, type: "spring" }}
              className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-gold to-gold-dark p-3 text-white"
            >
              <span className="text-3xl" aria-hidden>{b.emoji}</span>
              <div>
                <p className="text-sm font-bold">🏅 Lencana baru!</p>
                <p className="font-extrabold">{b.name}</p>
              </div>
            </motion.div>
          ))}

          {completedMissions.length > 0 && (
            <div className="rounded-2xl bg-violet-50 p-3">
              <p className="text-xs font-extrabold text-grape">
                📅 Misi selesai — ambil hadiahmu di Home!
              </p>
              {completedMissions.map((t) => {
                const def = MISSION_POOL.find((m) => m.id === t.missionId);
                return (
                  <p key={t.missionId} className="text-sm font-bold text-slate-600">
                    ✅ {def?.title ?? t.missionId}
                  </p>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-auto flex w-full flex-col gap-2"
      >
        <Link href={`/quiz/${topicId}`} className="block">
          <GameButton size="lg" className="w-full">
            🔄 Main Lagi
          </GameButton>
        </Link>
        <Link href="/adventure" className="block">
          <GameButton size="lg" variant="ghost" className="w-full">
            🗺️ Kembali ke Peta
          </GameButton>
        </Link>
      </motion.div>
    </main>
  );
}
