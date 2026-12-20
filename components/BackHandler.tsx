"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// Android back button / back swipe inside the installed app:
// go to the previous screen instead of closing the app. On the Dashboard, press back twice to exit.
// Does nothing in a normal browser.
export default function BackHandler() {
  const path = usePathname() || "";
  const router = useRouter();
  const now = useRef({ path, router });
  now.current = { path, router };
  const lastBack = useRef(0);

  useEffect(() => {
    const App = (window as any).Capacitor?.Plugins?.App;
    if (!App?.addListener) return;
    let handle: any;
    let dead = false;

    const hint = (msg: string) => {
      const d = document.createElement("div");
      d.textContent = msg;
      d.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#0b1440;color:#fff;padding:10px 18px;border-radius:999px;font:600 13px system-ui,sans-serif;z-index:99999;box-shadow:0 8px 24px rgba(0,0,0,.25)";
      document.body.appendChild(d);
      setTimeout(() => d.remove(), 1800);
    };

    const onBack = () => {
      const { path: p, router: r } = now.current;
      if (p === "/dashboard" || p === "/") {
        if (Date.now() - lastBack.current < 2000) { App.exitApp?.(); return; }
        lastBack.current = Date.now();
        hint("Press back again to exit");
        return;
      }
      if (window.history.length > 1) window.history.back();
      else r.replace("/dashboard");
    };

    Promise.resolve(App.addListener("backButton", onBack)).then((h: any) => { if (dead) h?.remove?.(); else handle = h; }).catch(() => {});
    return () => { dead = true; handle?.remove?.(); };
  }, []);

  return null;
}
