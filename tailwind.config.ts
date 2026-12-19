import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#0b1440", 800: "#101c52", 700: "#16246a", 600: "#1d2e80" },
        brand: "#18d4f5",
        azure: "#1d8ef5",
        amber: "#ff9a1f",
        ink: { DEFAULT: "rgb(var(--ink) / <alpha-value>)", soft: "rgb(var(--ink-soft) / <alpha-value>)", mute: "rgb(var(--ink-mute) / <alpha-value>)" },
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ok: "#12b76a",
        bad: "#f04438",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-bn)", "system-ui", "sans-serif"],
      },
      opacity: { 15: "0.15", 35: "0.35", 45: "0.45", 55: "0.55", 65: "0.65", 85: "0.85" },
      borderRadius: { xl2: "20px", ctl: "14px" },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,48,.04), 0 8px 24px -12px rgba(15,23,48,.10)",
        pop: "0 20px 50px -12px rgba(11,20,64,.35)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        sheet: { from: { transform: "translateY(100%)" }, to: { transform: "none" } },
        drawer: { from: { transform: "translateX(-100%)" }, to: { transform: "none" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        pulseDot: { "0%": { boxShadow: "0 0 0 0 rgba(18,183,106,.55)" }, "100%": { boxShadow: "0 0 0 8px rgba(18,183,106,0)" } },
        toast: { from: { opacity: "0", transform: "translateY(12px) scale(.98)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        rise: "rise .35s cubic-bezier(.2,.7,.2,1) both",
        fade: "fade .2s ease-out both",
        sheet: "sheet .28s cubic-bezier(.2,.8,.2,1) both",
        drawer: "drawer .26s cubic-bezier(.2,.8,.2,1) both",
        shimmer: "shimmer 1.4s infinite",
        dot: "pulseDot 1.6s infinite",
        toast: "toast .25s ease-out both",
      },
    },
  },
  plugins: [],
} satisfies Config;
