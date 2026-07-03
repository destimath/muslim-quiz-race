"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/home", label: "Home", emoji: "🏠" },
  { href: "/adventure", label: "Petualangan", emoji: "🗺️" },
  { href: "/shop", label: "Hadiah", emoji: "🎁" },
  { href: "/profile", label: "Profil", emoji: "👤" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] px-3"
      style={{ paddingBottom: "max(var(--safe-bottom), 8px)" }}
      aria-label="Navigasi utama"
    >
      <div className="flex items-stretch justify-around rounded-t-card bg-white/95 shadow-[0_-4px_20px_rgb(0_0_0/0.10)] backdrop-blur">
        {TABS.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex min-w-16 flex-col items-center gap-0.5 rounded-2xl px-3 py-2 text-[11px] font-bold",
                active ? "text-brand-dark" : "text-slate-400"
              )}
            >
              <span
                className={cn(
                  "flex h-9 w-12 items-center justify-center rounded-2xl text-xl transition-colors",
                  active && "bg-emerald-100"
                )}
                aria-hidden
              >
                {tab.emoji}
              </span>
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
