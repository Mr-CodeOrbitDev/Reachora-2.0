"use client";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { KEYS } from "@/lib/store";
import { Icon } from "@/components/ui";
import { askNotif, ensureChannels, notifStatus } from "@/lib/notify";

const SEEN = "reachora_perm_gate";
const DAY = 86400000;

// Full-screen permission request shown when the app opens and notifications are not allowed yet.
// If the person says "Not now" it comes back after a day; if they blocked it in phone settings, it explains how to turn it on (once a week).
export default function PermissionGate() {
  const { t } = useI18n();
  const [mode, setMode] = useState<"" | "ask" | "denied" | "done">("");
  const [busy, setBusy] = useState(false);
  const starter = useRef<() => void>();

  useEffect(() => {
    let dead = false;
    const check = async () => {
      const s = await notifStatus();
      if (dead) return;
      if (s === "granted") { ensureChannels(); return; }
      if (s === "unsupported") return;
      let last = 0; try { last = Number(localStorage.getItem(SEEN) || 0); } catch {}
      if (Date.now() - last > (s === "prompt" ? DAY : 7 * DAY)) setMode(s === "prompt" ? "ask" : "denied");
    };
    const start = () => { setTimeout(check, 500); };
    starter.current = start;
    let onboarded = true; try { onboarded = !!localStorage.getItem(KEYS.onboarded); } catch {}
    if (onboarded) start(); else window.addEventListener("reachora:onboarded", start, { once: true });
    return () => { dead = true; window.removeEventListener("reachora:onboarded", start); };
  }, []);

  const close = () => { try { localStorage.setItem(SEEN, String(Date.now())); } catch {} setMode(""); };
  const allow = async () => {
    setBusy(true);
    const r = await askNotif();
    setBusy(false);
    if (r === "granted") { setMode("done"); setTimeout(close, 1500); } else setMode("denied");
  };

  if (!mode) return null;
  const denied = mode === "denied", done = mode === "done";
  const items: [string, string][] = [["message", "n.gate.b1"], ["alert", "n.gate.b2"], ["wallet", "n.gate.b3"]];
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[80] flex animate-fade flex-col bg-canvas px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-azure/10">
          <span className={`grid h-20 w-20 place-items-center rounded-full text-white shadow-pop ${done ? "bg-ok check-pop" : denied ? "bg-amber" : "bg-azure"}`}>
            <Icon n={done ? "check" : denied ? "lock" : "bell"} size={36} />
          </span>
        </div>
        <h1 className="mt-6 text-center text-[24px] font-bold leading-tight">{done ? t("n.enabled") : denied ? t("n.denied.title") : t("n.gate.title")}</h1>
        <p className="mt-2 text-center text-[15px] leading-relaxed text-ink-soft">{done ? "" : denied ? t("n.denied.sub") : t("n.gate.sub")}</p>
        {!denied && !done && (
          <ul className="card mt-7 divide-y divide-line">
            {items.map(([icon, k]) => (
              <li key={k} className="flex items-center gap-3.5 px-4 py-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-azure/10 text-azure"><Icon n={icon} size={20} /></span>
                <span className="text-[14.5px] font-medium leading-snug">{t(k)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!done && (
        <div className="mx-auto w-full max-w-md space-y-2.5">
          {denied
            ? <button className="btn btn-primary w-full" onClick={close}>{t("n.ok")}</button>
            : <>
                <button className="btn btn-primary w-full" disabled={busy} onClick={allow}><Icon n="bell" size={18} />{t("n.allow")}</button>
                <button className="btn w-full text-ink-soft" onClick={close}>{t("n.later")}</button>
              </>}
        </div>
      )}
    </div>
  );
}
