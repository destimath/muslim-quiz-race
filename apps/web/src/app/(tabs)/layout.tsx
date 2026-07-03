"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "@/lib/client";
import { usePlayer } from "@/store/player";
import { BottomNav } from "@/components/game/BottomNav";

export default function TabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const refresh = usePlayer((s) => s.refresh);

  useEffect(() => {
    (async () => {
      if (!(await isAuthenticated())) {
        router.replace("/login");
        return;
      }
      refresh();
    })();
  }, [router, refresh]);

  return (
    <>
      <div className="min-h-dvh pb-28">{children}</div>
      <BottomNav />
    </>
  );
}
