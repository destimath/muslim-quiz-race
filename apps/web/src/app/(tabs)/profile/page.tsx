"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { signOut } from "@/lib/client";
import { usePlayer } from "@/store/player";
import { Card } from "@/components/ui/Card";
import { GameButton } from "@/components/ui/GameButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AvatarView } from "@/components/game/AvatarView";
import { cn } from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const profile = usePlayer((s) => s.profile);

  const accuracy =
    profile && profile.stats.totalAnswered > 0
      ? Math.round((profile.stats.totalCorrect / profile.stats.totalAnswered) * 100)
      : 0;

  async function logout() {
    await signOut();
    router.replace("/login");
  }

  return (
    <main className="flex flex-col gap-4 px-4 pt-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-2"
      >
        <AvatarView
          avatarKey={profile?.avatarKey ?? "avatar-boy-1"}
          accessoryKey={profile?.accessoryKey}
          backgroundKey={profile?.backgroundKey}
          frameKey={profile?.frameKey}
          size={96}
        />
        <h1 className="text-2xl font-extrabold text-slate-800">
          {profile?.username ?? "…"}
        </h1>
        <span className="rounded-full bg-brand px-4 py-1 text-sm font-extrabold text-white">
          Level {profile?.level ?? 1} · {profile?.levelName ?? "Santri Baru"}
        </span>
        <div className="w-full max-w-60">
          <ProgressBar value={profile?.levelProgress ?? 0} />
          <p className="mt-1 text-center text-xs font-bold text-slate-400">
            {profile?.xp ?? 0}
            {profile?.nextLevelXp ? ` / ${profile.nextLevelXp}` : ""} XP
          </p>
        </div>
      </motion.div>

      {/* Badges */}
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-700">🏅 Lencana</h2>
        <div className="grid grid-cols-5 gap-2">
          {profile?.badges.map((b) => (
            <Card
              key={b.id}
              className={cn(
                "flex flex-col items-center gap-1 p-2",
                !b.unlocked && "opacity-40 grayscale"
              )}
              title={`${b.name} — ${b.description}`}
            >
              <span className="text-2xl" aria-hidden>{b.emoji}</span>
              <span className="text-center text-[9px] font-extrabold leading-tight text-slate-600">
                {b.name}
              </span>
            </Card>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section>
        <h2 className="mb-2 text-lg font-extrabold text-slate-700">📊 Statistik</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Kuis dimainkan", value: profile?.stats.quizzesPlayed ?? 0, emoji: "🎮" },
            { label: "Jawaban benar", value: `${accuracy}%`, emoji: "🎯" },
            { label: "Combo terbaik", value: `x${profile?.stats.bestCombo ?? 0}`, emoji: "🔥" },
            { label: "Kuis sempurna", value: profile?.stats.perfectQuizzes ?? 0, emoji: "💯" },
            { label: "Bintang Ilmu", value: profile?.stars ?? 0, emoji: "⭐" },
            { label: "Streak", value: `${profile?.streak ?? 0} hari`, emoji: "📆" },
          ].map((s) => (
            <Card key={s.label} className="flex items-center gap-3 py-3">
              <span className="text-2xl" aria-hidden>{s.emoji}</span>
              <div>
                <p className="text-lg font-extrabold text-slate-800">{s.value}</p>
                <p className="text-xs font-bold text-slate-400">{s.label}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <GameButton variant="ghost" onClick={logout} className="mb-4">
        Keluar
      </GameButton>
    </main>
  );
}
