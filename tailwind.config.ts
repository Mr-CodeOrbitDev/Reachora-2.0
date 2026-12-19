import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { navy: "#0b1440", brand: "#18d4f5", azure: "#1d8ef5", amber: "#ff9a1f" } } },
  plugins: [],
} satisfies Config;
