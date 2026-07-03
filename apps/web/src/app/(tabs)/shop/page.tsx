"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { REWARD_CATEGORY_LABELS } from "@mqr/shared";
import { getClient } from "@/lib/client";
import type { ShopItemView, ShopResponse } from "@/lib/types";
import { usePlayer } from "@/store/player";
import { Card } from "@/components/ui/Card";
import { GameButton } from "@/components/ui/GameButton";
import { StatChip } from "@/components/game/hud";
import { Mascot } from "@/components/game/Mascot";
import { cn } from "@/lib/utils";

const CATEGORIES = ["avatar", "accessory", "background", "frame"] as const;

export default function ShopPage() {
  const [shop, setShop] = useState<ShopResponse | null>(null);
  const [tab, setTab] = useState<(typeof CATEGORIES)[number]>("avatar");
  const [toast, setToast] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<ShopItemView | null>(null);
  const refresh = usePlayer((s) => s.refresh);

  useEffect(() => {
    getClient().getShop().then(setShop).catch(() => {});
  }, []);

  function say(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  async function buy(item: ShopItemView) {
    setConfirm(null);
    try {
      const updated = await getClient().buyItem(item.id);
      setShop(updated);
      refresh();
      say(`MasyaAllah! ${item.name} sekarang milikmu 🎉`);
    } catch (e) {
      say(e instanceof Error ? e.message : "Ups, coba lagi ya");
    }
  }

  async function equip(item: ShopItemView) {
    try {
      const updated = await getClient().equipItem(item.id);
      setShop(updated);
      refresh();
      say(`${item.name} dipakai! ✨`);
    } catch (e) {
      say(e instanceof Error ? e.message : "Ups, coba lagi ya");
    }
  }

  const items = shop?.items.filter((i) => i.category === tab) ?? [];

  return (
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">🎁 Toko Hadiah</h1>
        <StatChip emoji="⭐" value={shop?.stars ?? 0} />
      </div>

      {/* Category tabs */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setTab(c)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition-colors",
              tab === c
                ? "bg-brand text-white shadow-card"
                : "bg-white text-slate-500 shadow-card"
            )}
          >
            {REWARD_CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 pb-6">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <Card
              className={cn(
                "flex flex-col items-center gap-2 py-4",
                item.equipped && "ring-4 ring-brand/60"
              )}
            >
              <span
                className="flex h-16 w-16 items-center justify-center rounded-2xl text-4xl"
                style={{
                  background:
                    item.value ?? "linear-gradient(160deg,#f1f5f9,#e2e8f0)",
                }}
                aria-hidden
              >
                {item.emoji}
              </span>
              <p className="text-center text-sm font-extrabold text-slate-700">
                {item.name}
              </p>
              {item.equipped ? (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-brand-dark">
                  ✓ Dipakai
                </span>
              ) : item.owned ? (
                <GameButton variant="sky" className="w-full text-sm" onClick={() => equip(item)}>
                  Pakai
                </GameButton>
              ) : (
                <GameButton
                  variant="gold"
                  className="w-full text-sm"
                  onClick={() => setConfirm(item)}
                  disabled={(shop?.stars ?? 0) < item.price}
                >
                  ⭐ {item.price}
                </GameButton>
              )}
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Confirm dialog */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-xs"
          >
            <Card className="flex flex-col items-center gap-3 p-5 text-center">
              <Mascot pose="guide" size={72} />
              <p className="font-extrabold text-slate-700">
                Beli {confirm.name} dengan ⭐ {confirm.price} Bintang Ilmu?
              </p>
              <div className="flex w-full gap-2">
                <GameButton variant="ghost" className="flex-1" onClick={() => setConfirm(null)}>
                  Batal
                </GameButton>
                <GameButton variant="gold" className="flex-1" onClick={() => buy(confirm)}>
                  Beli!
                </GameButton>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-800 px-5 py-2 text-sm font-extrabold text-gold"
        >
          {toast}
        </motion.div>
      )}
    </main>
  );
}
