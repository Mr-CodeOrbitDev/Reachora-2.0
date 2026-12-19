"use client";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/lib/api";
import { Icon } from "@/components/ui";

// A simple 4-digit PIN lock. The PIN is stored only as a hash on this device.
const KEY = "reachora_pin";
const RELOCK_AFTER_MS = 60_000;

export async function hashPin(p: string): Promise<string> {
  try {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("reachora:" + p));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
  } catch {
    let h = 5381;
    for (const c of "reachora:" + p) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
    return "x" + h;
  }
}
export const hasPin = () => { try { return !!localStorage.getItem(KEY); } catch { return false; } };
export const savePin = async (p: string) => { try { localStorage.setItem(KEY, await hashPin(p)); } catch {} };
export const clearPin = () => { try { localStorage.removeItem(KEY); } catch {} };

export function PinPad({ title, error, onDone }: { title: string; error?: string; onDone: (pin: string) => void }) {
  const [v, setV] = useState("");
  useEffect(() => {
    if (v.length !== 4) return;
    const id = setTimeout(() => { const p = v; setV(""); onDone(p); }, 140);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);
  const press = (d: string) => setV((x) => (x.length < 4 ? x + d : x));
  const key = "grid h-14 place-items-center rounded-2xl bg-canvas text-xl font-bold transition active:scale-95";
  return (
    <div className="mx-auto w-full max-w-[280px] py-4 text-center">
      <p className="text-base font-bold">{title}</p>
      <div className="mt-5 flex justify-center gap-4">
        {[0, 1, 2, 3].map((i) => <span key={i} className={cx("h-3.5 w-3.5 rounded-full border-2 transition-colors", i < v.length ? "border-azure bg-azure" : "border-ink-mute")} />)}
      </div>
      <p className="mt-3 h-5 text-sm font-semibold text-bad">{error || ""}</p>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => <button key={d} type="button" className={key} onClick={() => press(d)}>{d}</button>)}
        <span />
        <button type="button" className={key} onClick={() => press("0")}>0</button>
        <button type="button" aria-label="Delete" className={key} onClick={() => setV((x) => x.slice(0, -1))}><Icon n="backspace" size={22} /></button>
      </div>
    </div>
  );
}

// Wraps the app. Shows the PIN screen on open and again after the app was in the background for a minute.
export default function AppLock({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [locked, setLocked] = useState<boolean | null>(null);
  const [err, setErr] = useState("");
  const hiddenAt = useRef(0);

  useEffect(() => {
    setLocked(hasPin());
    const vis = () => {
      if (document.hidden) { hiddenAt.current = Date.now(); return; }
      if (hasPin() && hiddenAt.current && Date.now() - hiddenAt.current > RELOCK_AFTER_MS) setLocked(true);
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  const check = async (pin: string) => {
    let saved = ""; try { saved = localStorage.getItem(KEY) || ""; } catch {}
    if (saved && (await hashPin(pin)) === saved) { setErr(""); setLocked(false); }
    else setErr(t("lock.wrong"));
  };

  return (
    <>
      {children}
      {locked !== false && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
          {locked && (
            <>
              <img src="/logo.png" alt="Reachora" className="mb-6 h-16 w-16 rounded-2xl" />
              <PinPad title={t("lock.title")} error={err} onDone={check} />
              <a href="/api/auth/logout" onClick={() => clearPin()} className="mt-6 min-h-[44px] px-4 py-3 text-sm font-semibold text-azure">{t("lock.forgot")}</a>
            </>
          )}
        </div>
      )}
    </>
  );
}
