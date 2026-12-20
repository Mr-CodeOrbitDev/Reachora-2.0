"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { KEYS } from "@/lib/store";
import { Icon, Sheet } from "@/components/ui";

const SLIDES: [string, string][] = [["boost", "ob1"], ["pages", "ob2"], ["reports", "ob3"]];

// A short 3-step guide shown the first time the app opens. Settings can show it again.
export default function Onboarding() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  useEffect(() => {
    try { if (!localStorage.getItem(KEYS.onboarded)) setOpen(true); } catch {}
    const h = () => { setI(0); setOpen(true); };
    window.addEventListener("reachora:guide", h);
    return () => window.removeEventListener("reachora:guide", h);
  }, []);
  const close = () => { try { localStorage.setItem(KEYS.onboarded, "1"); } catch {} setOpen(false); window.dispatchEvent(new Event("reachora:onboarded")); };
  const [icon, key] = SLIDES[i];
  return (
    <Sheet open={open} onClose={close} title={t("ob.title")}>
      <div className="space-y-5 px-3 pb-3 pt-2 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n={icon} size={30} /></span>
        <div><h3 className="text-lg font-bold">{t(`${key}t`)}</h3><p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{t(`${key}d`)}</p></div>
        <div className="flex justify-center gap-1.5">{SLIDES.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-azure" : "w-1.5 bg-line"}`} />)}</div>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-ghost" onClick={close}>{t("ob.skip")}</button>
          <button className="btn btn-primary" onClick={() => (i < SLIDES.length - 1 ? setI(i + 1) : close())}>{i < SLIDES.length - 1 ? t("b.next") : t("ob.start")}</button>
        </div>
      </div>
    </Sheet>
  );
}
