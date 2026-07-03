"use client";

import { useEffect, useRef } from "react";
import { useMusic } from "@/store/music";
import { cn } from "@/lib/utils";

const SRC = "/noprecache/audio/backsound.mp3";

/**
 * Global looping backsound ("Gates of Clarity"). Mounted once in the root
 * layout. Browsers block autoplay, so playback (re)starts on the first
 * tap/click after load — which in practice is the child's first button press.
 */
export function MusicPlayer() {
  const enabled = useMusic((s) => s.enabled);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(SRC);
    audio.loop = true;
    audio.volume = 0.3;
    audio.preload = "none";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!enabled) {
      audio.pause();
      return;
    }
    const tryPlay = () => {
      audio.play().catch(() => {
        /* autoplay blocked — wait for a user gesture */
      });
    };
    tryPlay();
    window.addEventListener("pointerdown", tryPlay);
    return () => window.removeEventListener("pointerdown", tryPlay);
  }, [enabled]);

  return null;
}

/** Round 🔊/🔇 button; place anywhere (header, HUD). */
export function MusicToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useMusic();
  return (
    <button
      onClick={toggle}
      aria-label={enabled ? "Matikan musik" : "Nyalakan musik"}
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg shadow-card",
        className
      )}
    >
      {enabled ? "🔊" : "🔇"}
    </button>
  );
}
