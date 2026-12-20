"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { listenTaps, markSeen, notify, notifStatus, wasSeen } from "@/lib/notify";

const EVERY = 90000; // look for news every 90 seconds while the app is on screen
const BASE = "reachora_notif_base";
const prefs = (): Record<string, boolean> => { try { return JSON.parse(localStorage.getItem("reachora_prefs") || "{}"); } catch { return {}; } };

// Checks for new Messenger messages and ad problems and shows them as phone notifications.
// It works while the app is open (or was used a moment ago). Notifications with the app fully closed need a push server.
export default function NotifyWatcher({ account }: { account: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const tRef = useRef(t); tRef.current = t;
  const accRef = useRef(account); accRef.current = account;
  const busy = useRef(false);

  useEffect(() => listenTaps((href) => router.push(href)), [router]);

  useEffect(() => {
    const messages = async (first: boolean) => {
      const pages = ((await api("/api/meta/pages")).data || []).slice(0, 5) as any[];
      let sent = 0;
      for (const p of pages) {
        let convs: any[] = [];
        try { convs = (await api(`/api/meta/page?page=${p.id}&kind=conversations`)).data || []; } catch { continue; }
        for (const c of convs.filter((x) => x.unread > 0)) {
          const key = `msg:${c.id}:${c.updated}`;
          if (wasSeen(key)) continue;
          if (first || sent >= 3) { markSeen(key); continue; } // first run: do not announce old unread messages
          sent++;
          await notify({ key, title: `${c.name} · ${p.name}`, body: String(c.snippet || tRef.current("n.newmsg")).slice(0, 120), href: `/pages/${p.id}/inbox`, channel: "messages" });
        }
      }
    };
    const alerts = async (account: string) => {
      const p = prefs();
      const tt = tRef.current;
      if (p.ad_status !== false) {
        const ads = ((await api(`/api/meta/ads?account=${account}`)).data || []) as any[];
        for (const a of ads.filter((x) => ["DISAPPROVED", "WITH_ISSUES"].includes(x.effective_status)).slice(0, 3))
          await notify({ key: `ad:${a.id}:${a.effective_status}`, title: tt("a.rejected"), body: String(a.name || ""), href: "/support", channel: "alerts" });
      }
      if (p.low_balance !== false) {
        const b = await api(`/api/meta/billing?account=${account}`);
        const cap = Number(b?.spend_cap || 0), spent = Number(b?.amount_spent || 0);
        if (cap > 0 && (cap - spent) / cap < 0.1) await notify({ key: `bal:${account}:${Math.floor(Date.now() / (3 * 86400000))}`, title: tt("a.limit"), body: "", href: "/billing", channel: "alerts" });
      }
    };
    const run = async () => {
      if (busy.current || document.visibilityState !== "visible" || !navigator.onLine) return;
      busy.current = true;
      try {
        if ((await notifStatus()) !== "granted") return;
        const p = prefs();
        if (p.n_msgs !== false) {
          let first = false; try { first = !localStorage.getItem(BASE); } catch {}
          try { await messages(first); try { localStorage.setItem(BASE, "1"); } catch {} } catch {}
        }
        if (p.n_alerts !== false && accRef.current) { try { await alerts(accRef.current); } catch {} }
      } finally { busy.current = false; }
    };
    const first = setTimeout(run, 8000);
    const iv = setInterval(run, EVERY);
    const vis = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearTimeout(first); clearInterval(iv); document.removeEventListener("visibilitychange", vis); };
  }, []);

  return null;
}
