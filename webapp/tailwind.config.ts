import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#F4EFE4",
          deep: "#EBE3D2",
          dark: "#E2D8C2",
        },
        ink: {
          DEFAULT: "#2A2018",
          soft: "#5C5043",
          faint: "#8A7E6E",
        },
        clay: {
          DEFAULT: "#BC4A2E",
          deep: "#8E3320",
          light: "#D9785C",
        },
        ochre: {
          DEFAULT: "#C2882B",
          deep: "#9A6817",
        },
        forest: {
          DEFAULT: "#3E5C42",
          deep: "#2C4530",
          light: "#6B8A6E",
        },
        line: {
          DEFAULT: "#D8CDB8",
          strong: "#C3B59A",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-atkinson)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(42,32,24,0.04), 0 8px 24px -12px rgba(42,32,24,0.18)",
        lift: "0 2px 4px rgba(42,32,24,0.06), 0 18px 40px -18px rgba(42,32,24,0.30)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.8)", opacity: "0.7" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-ring": "pulse-ring 1.8s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
