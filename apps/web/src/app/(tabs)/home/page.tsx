"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { findTopic } from "@mqr/shared";
import { getClient } from "@/lib/client";
import type { MissionView } from "@/lib/types";
import { usePlayer } from "@/store/player";
import { Card } from "@/components/ui/Card";
import { GameButton } from "@/components/ui/GameButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AvatarView } from "@/components/game/AvatarView";
import { StatChip } from "@/components/game/hud";
import { Mascot } from "@/components/game/Mascot";
import { MusicToggle } from "@/components/game/Music";

const stagger = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const { profile, refresh } = usePlayer();
  const [missions, setMissions] = useState<MissionView[]>([]);
  const [lastTopic, setLastTopic] = useState<string | null>(null);
  const [claimedToast, setClaimedToast] = useState<string | null>(null);

  useEffect(() => {
    getClient().getMissions().then((m) => setMissions(m.missions)).catch(() => {});
    setLastTopic(localStorage.getItem("mqr-last-topic"));
  }, []);

  async function claim(m: MissionView) {
    try {
      const r = await getClient().claimMission(m.id);
      setClaimedToast(`+${r.rewardXp} XP · +${r.rewardStars} ⭐ MasyaAllah!`);
      setTimeout(() => setClaimedToast(null), 2500);
      setMissions((ms) =>
        ms.map((x) => (x.id === m.id ? { ...x, claimed: true } : x))
      );
      refresh();
    } catch {
      /* already claimed */
    }
  }

  const continueTopic = lastTopic ? findTopic(lastTopic) : null;

  return (
    <motion.main
      className="flex flex-col gap-4 px-4 pt-6"
      initial="hidden"
      animate="show"
      transition={{ staggerChildren: 0.06 }}
    >
      {/* Header */}
      <motion.div variants={stagger} className="flex items-center gap-3">
        <AvatarView
          avatarKey={profile?.avatarKey ?? "avatar-boy-1"}
          accessoryKey={profile?.accessoryKey}
          backgroundKey={profile?.backgroundKey}
          frameKey={profile?.frameKey}
          size={56}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-500">Assalamu&apos;alaikum,</p>
          <h1 className="truncate text-xl font-extrabold text-slate-800">
            {profile?.username ?? "…"}
          </h1>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatChip emoji="⭐" value={profile?.stars ?? 0} />
          <StatChip emoji="🔥" value={`${profile?.streak ?? 0} hari`} />
        </div>
        <MusicToggle />
      </motion.div>

      {/* Level card */}
      <motion.div variants={stagger}>
        <Card className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand text-white">
            <span className="text-[10px] font-bold leading-none">LEVEL</span>
            <span className="text-xl font-extrabold leading-none">
              {profile?.level ?? 1}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between">
              <p className="truncate font-extrabold text-slate-700">
                {profile?.levelName ?? "Santri Baru"}
              </p>
              <p className="text-xs font-bold text-slate-400">
                {profile?.xp ?? 0}
                {profile?.nextLevelXp ? ` / ${profile.nextLevelXp}` : ""} XP
              </p>
            </div>
            <ProgressBar value={profile?.levelProgress ?? 0} className="mt-1.5" />
          </div>
        </Card>
      </motion.div>

      {/* Play */}
      <motion.div variants={stagger} className="flex flex-col gap-2">
        <Link href="/adventure" className="block">
          <GameButton size="xl" className="w-full">
            ▶ MAIN — Ayo bermain kuis!
          </GameButton>
        </Link>
        {continueTopic && (
          <Link href={`/quiz/${continueTopic.topic.id}`} className="block">
            <Card className="flex items-center gap-3 py-3">
              <span className="text-3xl" aria-hidden>
                {continueTopic.topic.emoji}
              </span>
              <div className="flex-1">
                <p className="text-xs font-bold text-slate-400">Lanjutkan belajar</p>
                <p className="font-extrabold text-slate-700">
                  {continueTopic.topic.name}
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-extrabold text-brand-dark">
                Lanjut →
              </span>
            </Card>
          </Link>
        )}
      </motion.div>

      {/* Daily missions */}
      <motion.section variants={stagger}>
        <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold text-slate-700">
          📅 Misi Harian
        </h2>
        <div className="flex flex-col gap-2">
          {missions.map((m) => (
            <Card key={m.id} className="flex items-center gap-3 py-3">
              <span className="text-2xl" aria-hidden>{m.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-slate-700">
                  {m.title}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <ProgressBar
                    value={m.progress / m.target}
                    className="h-2.5 flex-1"
                    barClassName="from-brand to-emerald-400"
                  />
                  <span className="text-xs font-bold text-slate-400">
                    {m.progress}/{m.target}
                  </span>
                </div>
              </div>
              {m.claimed ? (
                <span className="text-2xl" aria-label="Selesai">✅</span>
              ) : m.completed ? (
                <GameButton variant="gold" onClick={() => claim(m)} className="px-3 text-sm">
                  Ambil ⭐{m.rewardStars}
                </GameButton>
              ) : (
                <span className="text-xs font-extrabold text-gold-dark">
                  +{m.rewardStars}⭐
                </span>
              )}
            </Card>
          ))}
        </div>
      </motion.section>

      {/* Leaderboard entry */}
      <motion.div variants={stagger}>
        <Link href="/leaderboard" className="block">
          <Card className="flex items-center gap-3 py-3">
            <span className="text-2xl" aria-hidden>🏆</span>
            <p className="flex-1 font-extrabold text-slate-700">Papan Peringkat</p>
            <span className="text-slate-300">→</span>
          </Card>
        </Link>
      </motion.div>

      {/* Barakah greeting */}
      <motion.div variants={stagger} className="flex items-end gap-2 pb-2">
        <Mascot pose="guide" size={72} />
        <Card className="mb-3 flex-1 px-3 py-2 text-sm font-bold text-slate-600">
          Belajar · Bermain · Berprestasi — jadi anak shalih dan cerdas! 🌟
        </Card>
      </motion.div>

      {claimedToast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-800 px-5 py-2 font-extrabold text-gold"
        >
          {claimedToast}
        </motion.div>
      )}
    </motion.main>
  );
}
