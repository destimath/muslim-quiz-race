import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#10b981",
          dark: "#059669",
          darker: "#047857",
        },
        gold: {
          DEFAULT: "#fbbf24",
          dark: "#f59e0b",
          darker: "#d97706",
        },
        sky: {
          DEFAULT: "#38bdf8",
          dark: "#0ea5e9",
        },
        grape: {
          DEFAULT: "#8b5cf6",
          dark: "#7c3aed",
          deep: "#3b1c6e",
        },
        answer: {
          red: "#ef4444",
          redDark: "#b91c1c",
          blue: "#3b82f6",
          blueDark: "#1d4ed8",
          green: "#22c55e",
          greenDark: "#15803d",
          yellow: "#f59e0b",
          yellowDark: "#b45309",
        },
      },
      borderRadius: {
        card: "24px",
        btn: "20px",
      },
      boxShadow: {
        card: "0 4px 20px rgb(0 0 0 / 0.08)",
        pop: "0 8px 30px rgb(0 0 0 / 0.16)",
      },
      fontFamily: {
        game: [
          '"Baloo 2"',
          "ui-rounded",
          '"Comic Sans MS"',
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
