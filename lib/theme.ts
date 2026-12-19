export type Theme = "system" | "light" | "dark";
export const THEME_KEY = "reachora_theme";

export function getTheme(): Theme {
  try { const t = localStorage.getItem(THEME_KEY); if (t === "light" || t === "dark" || t === "system") return t; } catch {}
  return "system";
}

export function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#070d2b" : "#0b1440");
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(THEME_KEY, t); } catch {}
  applyTheme(t);
}
