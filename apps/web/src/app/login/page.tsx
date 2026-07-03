"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";
import { startDemo } from "@/lib/demo-client";
import { GameButton } from "@/components/ui/GameButton";
import { Card } from "@/components/ui/Card";
import { Mascot } from "@/components/game/Mascot";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"buttons" | "email">("buttons");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function loginGoogle() {
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/home` },
    });
  }

  async function loginEmail(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (err) {
      // Try sign-up for new players
      const { error: err2 } = await supabase.auth.signUp({ email, password });
      if (err2) {
        setError("Email atau kata sandi salah. Coba lagi ya!");
        setBusy(false);
        return;
      }
    }
    router.replace("/home");
  }

  function playAsGuest() {
    startDemo("Tamu");
    router.replace("/home");
  }

  return (
    <main className="flex min-h-dvh flex-col justify-end px-5 pb-10 pt-8">
      <motion.div
        className="mb-6 flex flex-col items-center text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Mascot pose="welcome" size={130} />
        <h1 className="mt-2 text-3xl font-extrabold text-emerald-700">
          Muslim Quiz Race
        </h1>
        <Card className="mt-3 max-w-xs px-4 py-2 text-sm font-bold text-slate-600">
          Hai! Aku <span className="text-orange-500">Barakah</span> 🐾 Temanmu
          belajar Islam dengan cara seru!
        </Card>
      </motion.div>

      <motion.div
        className="flex flex-col gap-3"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        {supabaseConfigured ? (
          mode === "buttons" ? (
            <>
              <GameButton size="lg" variant="ghost" onClick={loginGoogle} disabled={busy}>
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.1h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.6z" />
                  <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.8-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-6-2.1-6.9-5.1H1.2v3C3.2 21.3 7.3 24 12 24z" />
                  <path fill="#FBBC05" d="M5.1 14.3c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3v-3H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l3.9-3z" />
                  <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.4-3.3C17.9 1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l3.9 3C6 6.8 8.8 4.7 12 4.7z" />
                </svg>
                Masuk dengan Google
              </GameButton>
              <GameButton size="lg" onClick={() => setMode("email")}>
                ✉️ Masuk dengan Email
              </GameButton>
            </>
          ) : (
            <Card>
              <form onSubmit={loginEmail} className="flex flex-col gap-3">
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-12 rounded-btn border-2 border-slate-200 px-4 font-bold outline-none focus:border-brand"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-12 rounded-btn border-2 border-slate-200 px-4 font-bold outline-none focus:border-brand"
                />
                {error && (
                  <p className="text-sm font-bold text-red-500">{error}</p>
                )}
                <GameButton size="lg" type="submit" disabled={busy}>
                  Masuk / Daftar
                </GameButton>
                <button
                  type="button"
                  className="text-sm font-bold text-slate-400"
                  onClick={() => setMode("buttons")}
                >
                  ← Kembali
                </button>
              </form>
            </Card>
          )
        ) : (
          <>
            <GameButton size="xl" onClick={playAsGuest}>
              ▶ Main Sekarang
            </GameButton>
            <p className="text-center text-xs font-bold text-slate-400">
              Mode demo — login Google/Email aktif setelah Supabase
              dikonfigurasi
            </p>
          </>
        )}
      </motion.div>
    </main>
  );
}
