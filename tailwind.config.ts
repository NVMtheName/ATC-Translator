import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(215 45% 4%)",
        surface: "hsl(215 40% 7%)",
        surfaceAlt: "hsl(215 35% 11%)",
        border: "hsl(190 30% 22%)",
        borderStrong: "hsl(190 50% 38%)",
        foreground: "hsl(180 18% 94%)",
        muted: "hsl(195 15% 62%)",
        primary: "hsl(178 95% 55%)",
        accent: "hsl(145 85% 55%)",
        amber: "hsl(38 100% 58%)",
        warn: "hsl(45 100% 58%)",
        danger: "hsl(0 92% 60%)",
      },
      fontFamily: {
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "DejaVu Sans Mono",
          "monospace",
        ],
      },
      boxShadow: {
        hud: "0 0 0 1px hsl(190 50% 38% / 0.6), 0 0 24px -4px hsl(190 90% 40% / 0.25) inset",
        danger:
          "0 0 0 1px hsl(0 90% 60% / 0.7), 0 0 30px hsl(0 90% 55% / 0.35), 0 0 60px hsl(0 90% 55% / 0.2) inset",
      },
      keyframes: {
        pulseRing: {
          "0%,100%": { opacity: "0.35", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" },
        },
        stripe: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "40px 0" },
        },
        blink: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        pulseRing: "pulseRing 1.2s ease-in-out infinite",
        stripe: "stripe 1s linear infinite",
        blink: "blink 1s ease-in-out infinite",
        scan: "scan 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
