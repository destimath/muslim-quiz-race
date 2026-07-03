"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function Hearts({ total, left }: { total: number; left: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${left} dari ${total} hati`}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.span
          key={i}
          className="text-xl"
          animate={i >= left ? { scale: 0.85, opacity: 0.35 } : { scale: 1 }}
          aria-hidden
        >
          {i < left ? "❤️" : "🤍"}
        </motion.span>
      ))}
    </div>
  );
}

export function TimerRing({
  secondsLeft,
  totalSeconds,
  size = 56,
}: {
  secondsLeft: number;
  totalSeconds: number;
  size?: number;
}) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, secondsLeft / totalSeconds);
  const danger = secondsLeft <= 3;
  return (
    <motion.div
      className="relative"
      style={{ width: size, height: size }}
      animate={danger ? { scale: [1, 1.08, 1] } : {}}
      transition={danger ? { repeat: Infinity, duration: 0.5 } : {}}
    >
      <svg viewBox="0 0 56 56" width={size} height={size}>
        <circle cx="28" cy="28" r={r} fill="white" stroke="#e2e8f0" strokeWidth="5" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke={danger ? "#ef4444" : "#10b981"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          transform="rotate(-90 28 28)"
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center text-lg font-extrabold",
          danger ? "text-red-500" : "text-slate-700"
        )}
      >
        {secondsLeft}
      </span>
    </motion.div>
  );
}

export function ComboFlame({ combo }: { combo: number }) {
  return (
    <AnimatePresence>
      {combo >= 2 && (
        <motion.div
          key={combo}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [1.4, 1], opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-sm font-extrabold text-orange-600"
        >
          🔥 Combo x{combo}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StatChip({
  emoji,
  value,
  className,
}: {
  emoji: string;
  value: string | number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-slate-700 shadow-card",
        className
      )}
    >
      <span aria-hidden>{emoji}</span>
      {value}
    </span>
  );
}
