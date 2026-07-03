"use client";

import { motion } from "framer-motion";

export type MascotPose = "welcome" | "cheer" | "explain" | "encourage" | "guide";

/**
 * Barakah — cute orange cat with a green peci. Pure inline SVG (zero
 * network cost). Poses tweak eyes/mouth/arms.
 */
export function Mascot({
  pose = "welcome",
  size = 120,
  className,
  animate = true,
}: {
  pose?: MascotPose;
  size?: number;
  className?: string;
  animate?: boolean;
}) {
  const happy = pose === "cheer" || pose === "encourage" || pose === "welcome";
  const bounce =
    pose === "cheer"
      ? { y: [0, -10, 0], transition: { repeat: Infinity, duration: 0.7 } }
      : animate
        ? { y: [0, -3, 0], transition: { repeat: Infinity, duration: 2.4 } }
        : undefined;

  return (
    <motion.svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      className={className}
      animate={bounce}
      aria-label="Barakah si kucing"
      role="img"
    >
      {/* tail */}
      <path
        d="M95 105 q18 -4 14 -22"
        fill="none"
        stroke="#f59e0b"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* body */}
      <ellipse cx="60" cy="102" rx="30" ry="24" fill="#fb923c" />
      <ellipse cx="60" cy="108" rx="16" ry="13" fill="#ffedd5" />
      {/* arms */}
      {pose === "welcome" || pose === "cheer" ? (
        <>
          <path d="M33 96 q-12 -8 -10 -20" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M87 96 q12 -8 10 -20" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      ) : pose === "guide" ? (
        <>
          <path d="M33 96 q-4 8 2 14" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M87 96 q14 -2 18 -12" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M33 96 q-4 8 2 14" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M87 96 q4 8 -2 14" stroke="#fb923c" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* ears */}
      <path d="M30 34 L38 12 L52 28 Z" fill="#fb923c" />
      <path d="M90 34 L82 12 L68 28 Z" fill="#fb923c" />
      <path d="M35 30 L39 19 L47 28 Z" fill="#fda4af" />
      <path d="M85 30 L81 19 L73 28 Z" fill="#fda4af" />
      {/* head */}
      <circle cx="60" cy="52" r="32" fill="#fb923c" />
      {/* stripes */}
      <path d="M38 36 q4 6 0 10" stroke="#ea580c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M82 36 q-4 6 0 10" stroke="#ea580c" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* muzzle */}
      <ellipse cx="60" cy="62" rx="16" ry="12" fill="#ffedd5" />
      {/* peci */}
      <path d="M34 34 a26 16 0 0 1 52 0 l-2 8 a50 50 0 0 0 -48 0 Z" fill="#059669" />
      <path d="M34 34 a26 8 0 0 0 52 0" fill="#10b981" />
      {/* eyes */}
      {happy ? (
        <>
          <path d="M44 48 q5 -6 10 0" stroke="#1f2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M66 48 q5 -6 10 0" stroke="#1f2937" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="49" cy="48" r="4.5" fill="#1f2937" />
          <circle cx="71" cy="48" r="4.5" fill="#1f2937" />
          <circle cx="50.5" cy="46.5" r="1.5" fill="#fff" />
          <circle cx="72.5" cy="46.5" r="1.5" fill="#fff" />
        </>
      )}
      {/* nose + mouth */}
      <path d="M57 58 L63 58 L60 62 Z" fill="#f43f5e" />
      {pose === "explain" ? (
        <path d="M54 68 q6 4 12 0" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M52 66 q8 8 16 0" stroke="#1f2937" strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
      {/* whiskers */}
      <path d="M28 58 h12 M28 64 h12 M80 58 h12 M80 64 h12" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  );
}
