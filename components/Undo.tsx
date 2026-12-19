"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/lib/api";

type Show = (msg: string, onUndo?: () => Promise<unknown> | void, bad?: boolean) => void;
type Item = { msg: string; undo?: () => Promise<unknown> | void; bad?: boolean };

const U = createContext<Show>(() => {});
// show("Campaign paused", () => resume())  -> a bar with an Undo button. show("Saved") -> a plain message.
export const useUndo = () => useContext(U);

export function UndoProvider({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [item, setItem] = useState<Item | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show: Show = useCallback((msg, undo, bad) => {
    if (timer.current) clearTimeout(timer.current);
    setItem({ msg, undo, bad });
    timer.current = setTimeout(() => setItem(null), undo ? 7000 : 4000);
  }, []);

  const doUndo = async () => {
    if (!item?.undo || busy) return;
    setBusy(true);
    try { await item.undo(); setItem(null); window.dispatchEvent(new Event("reachora:refresh")); }
    catch (e: any) { show(e?.message || "Something went wrong", undefined, true); }
    setBusy(false);
  };

  return (
    <U.Provider value={show}>
      {children}
      {item && (
        <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] mx-auto max-w-md md:bottom-8">
          <div className={cx("pointer-events-auto flex animate-toast items-center justify-between gap-3 rounded-ctl px-4 py-3 text-sm font-semibold text-white shadow-pop", item.bad ? "bg-bad" : "bg-navy ring-1 ring-white/10")}>
            <span className="min-w-0 break-words">{item.msg}</span>
            {item.undo && <button onClick={doUndo} disabled={busy} className="shrink-0 rounded-lg px-2.5 py-1.5 font-bold text-brand disabled:opacity-50">{busy ? "..." : t("c.undo")}</button>}
          </div>
        </div>
      )}
    </U.Provider>
  );
}
