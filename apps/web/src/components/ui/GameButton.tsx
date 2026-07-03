"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const gameButton = cva(
  [
    "inline-flex items-center justify-center gap-2 select-none",
    "rounded-btn font-extrabold tracking-wide text-white",
    "border-b-4 transition-all duration-100",
    "active:translate-y-0.5 active:border-b-2",
    "disabled:opacity-50 disabled:pointer-events-none",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand border-brand-darker shadow-card",
        gold: "bg-gold-dark border-gold-darker shadow-card",
        sky: "bg-sky-dark border-sky-600 shadow-card",
        purple: "bg-grape border-grape-dark shadow-card",
        ghost:
          "bg-white text-slate-700 border-slate-200 shadow-card",
        answerRed: "bg-answer-red border-answer-redDark",
        answerBlue: "bg-answer-blue border-answer-blueDark",
        answerGreen: "bg-answer-green border-answer-greenDark",
        answerYellow: "bg-answer-yellow border-answer-yellowDark",
      },
      size: {
        md: "min-h-12 px-5 text-base",
        lg: "min-h-14 px-6 text-lg",
        xl: "min-h-16 px-8 text-xl",
        answer: "min-h-[72px] px-4 text-base w-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface GameButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof gameButton> {}

export const GameButton = forwardRef<HTMLButtonElement, GameButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(gameButton({ variant, size }), className)}
      {...props}
    />
  )
);
GameButton.displayName = "GameButton";
