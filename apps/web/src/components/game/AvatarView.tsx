"use client";

import { SHOP_ITEMS } from "@mqr/shared";
import { cn } from "@/lib/utils";

const FRAME_STYLE: Record<string, string> = {
  "frame-emas": "ring-4 ring-gold shadow-[0_0_16px_rgba(251,191,36,0.7)]",
  "frame-bintang": "ring-4 ring-sky",
  "frame-pelangi":
    "ring-4 ring-transparent [background:linear-gradient(white,white)_padding-box,conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#8b5cf6,#ef4444)_border-box] border-4 border-transparent",
};

function itemEmoji(key: string | null | undefined, fallback = ""): string {
  if (!key) return fallback;
  return SHOP_ITEMS.find((i) => i.id === key)?.emoji ?? fallback;
}

export function AvatarView({
  avatarKey,
  accessoryKey,
  backgroundKey,
  frameKey,
  size = 64,
  className,
}: {
  avatarKey: string;
  accessoryKey?: string | null;
  backgroundKey?: string | null;
  frameKey?: string | null;
  size?: number;
  className?: string;
}) {
  const bg = backgroundKey
    ? SHOP_ITEMS.find((i) => i.id === backgroundKey)?.value
    : undefined;
  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-sky-100",
        frameKey ? FRAME_STYLE[frameKey] : "ring-4 ring-white",
        className
      )}
      style={{ width: size, height: size, background: bg }}
    >
      <span style={{ fontSize: size * 0.55 }} aria-hidden>
        {itemEmoji(avatarKey, "👦")}
      </span>
      {accessoryKey && (
        <span
          className="absolute -bottom-1 -right-1 rounded-full bg-white shadow-card flex items-center justify-center"
          style={{ width: size * 0.42, height: size * 0.42, fontSize: size * 0.26 }}
          aria-hidden
        >
          {itemEmoji(accessoryKey)}
        </span>
      )}
    </div>
  );
}
