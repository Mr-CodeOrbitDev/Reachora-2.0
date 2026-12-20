"use client";
import { useEffect } from "react";
import { finishLogin } from "@/lib/nativeLogin";

// Android app only: when the phone's browser finishes Facebook login it opens reachora://auth?blob=...
// This receives that link and completes the sign-in inside the app. Does nothing in a normal browser.
export default function AuthLinkListener() {
  useEffect(() => {
    const App = (window as any).Capacitor?.Plugins?.App;
    if (!App?.addListener) return;
    let handle: any;
    let dead = false;
    Promise.resolve(App.addListener("appUrlOpen", (e: any) => { finishLogin(String(e?.url || "")); }))
      .then((h: any) => { if (dead) h?.remove?.(); else handle = h; }).catch(() => {});
    Promise.resolve(App.getLaunchUrl?.()).then((r: any) => { if (r?.url) finishLogin(String(r.url)); }).catch(() => {});
    return () => { dead = true; handle?.remove?.(); };
  }, []);
  return null;
}
