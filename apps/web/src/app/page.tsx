"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { isAuthenticated } from "@/lib/client";
import { Mascot } from "@/components/game/Mascot";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const authed = await isAuthenticated();
      // Small delay so the splash doesn't flash jarringly
      await new Promise((r) => setTimeout(r, 700));
      if (!cancelled) router.replace(authed ? "/home" : "/login");
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gradient-to-b from-violet-600 to-violet-900 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120 }}
      >
        <Mascot pose="welcome" size={140} />
      </motion.div>
      <div>
        <h1 className="text-4xl font-extrabold text-white drop-shadow">
          Muslim Quiz Race
        </h1>
        <p className="mt-1 font-bold text-violet-200">
          Belajar Islam Jadi Seru! 🌙✨
        </p>
      </div>
      <motion.div
        className="h-2 w-40 overflow-hidden rounded-full bg-white/20"
        aria-label="Memuat"
      >
        <motion.div
          className="h-full rounded-full bg-gold"
          initial={{ width: "10%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.9 }}
        />
      </motion.div>
    </main>
  );
}
