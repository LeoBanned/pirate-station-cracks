/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "Cascadia Code",
          "Menlo",
          "monospace",
        ],
      },
      colors: {
        hv: {
          bg: "#06070d",
          panel: "rgba(12, 16, 32, 0.72)",
          panel2: "rgba(20, 24, 48, 0.55)",
          border: "rgba(120, 140, 220, 0.18)",
          borderHot: "rgba(168, 85, 247, 0.55)",
          accent: "#a855f7",
          cyan: "#22d3ee",
          mint: "#5eead4",
          pink: "#f472b6",
          amber: "#fbbf24",
          danger: "#ef4444",
          ok: "#22c55e",
          dim: "#6b7290",
          ink: "#0a0d18",
        },
      },
      boxShadow: {
        glow: "0 0 32px rgba(168, 85, 247, 0.35)",
        "glow-cyan": "0 0 32px rgba(34, 211, 238, 0.35)",
        "glow-pink": "0 0 32px rgba(244, 114, 182, 0.35)",
        "glow-amber": "0 0 32px rgba(251, 191, 36, 0.30)",
        "glow-ok": "0 0 32px rgba(34, 197, 94, 0.35)",
        "glow-danger": "0 0 32px rgba(239, 68, 68, 0.40)",
      },
      keyframes: {
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "border-shimmer": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "45%": { opacity: "1" },
          "50%": { opacity: "0.78" },
          "55%": { opacity: "1" },
        },
        "blink-caret": {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
      },
      animation: {
        "gradient-shift": "gradient-shift 14s ease infinite",
        float: "float 6s ease-in-out infinite",
        "pulse-slow": "pulse-slow 4s ease-in-out infinite",
        "spin-slow": "spin-slow 30s linear infinite",
        scanline: "scanline 6s linear infinite",
        "border-shimmer": "border-shimmer 6s linear infinite",
        flicker: "flicker 5s ease-in-out infinite",
        "blink-caret": "blink-caret 1.1s steps(1) infinite",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(120,140,220,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(120,140,220,0.08) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
