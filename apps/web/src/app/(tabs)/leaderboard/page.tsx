"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getClient } from "@/lib/client";
import type { LeaderboardResponse } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { AvatarView } from "@/components/game/AvatarView";
import { cn } from "@/lib/utils";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const [scope, setScope] = useState<"global" | "weekly">("global");
  const [data, setData] = useState<LeaderboardResponse | null>(null);

  useEffect(() => {
    getClient().getLeaderboard(scope).then(setData).catch(() => {});
  }, [scope]);

  return (
    <main className="px-4 pt-6">
      <h1 className="mb-4 text-center text-2xl font-extrabold text-slate-800">
        🏆 Papan Peringkat
      </h1>

      <div className="mb-4 flex justify-center gap-2">
        {(["global", "weekly"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-extrabold",
              scope === s
                ? "bg-grape text-white shadow-card"
                : "bg-white text-slate-500 shadow-card"
            )}
          >
            {s === "global" ? "Global" : "Mingguan"}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 pb-6">
        {data?.entries.map((e, i) => (
          <motion.div
            key={e.userId}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(i * 0.04, 0.5) }}
          >
            <Card
              className={cn(
                "flex items-center gap-3 py-2.5",
                e.isMe && "ring-4 ring-gold/60"
              )}
            >
              <span className="w-8 text-center text-lg font-extrabold text-slate-500">
                {MEDALS[e.rank - 1] ?? e.rank}
              </span>
              <AvatarView avatarKey={e.avatarKey} frameKey={e.frameKey} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-extrabold text-slate-700">
                  {e.username}
                  {e.isMe && <span className="text-brand-dark"> (Kamu)</span>}
                </p>
                <p className="text-xs font-bold text-slate-400">Level {e.level}</p>
              </div>
              <span className="font-extrabold text-gold-dark">{e.xp} XP</span>
            </Card>
          </motion.div>
        ))}
        {data && "rank" in data.me && (
          <p className="mt-2 text-center text-sm font-bold text-slate-500">
            Peringkatmu: #{data.me.rank} · {data.me.xp} XP — terus semangat! 💪
          </p>
        )}
      </div>
    </main>
  );
}
