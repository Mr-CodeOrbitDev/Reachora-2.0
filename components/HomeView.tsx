"use client";
import Link from "next/link";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { cx } from "@/lib/api";
import { Icon } from "@/components/ui";

function View({ error }: { error?: string }) {
  const { t, lang, setLang } = useI18n();
  return (
    <main className="relative flex min-h-screen flex-col bg-navy px-6 pb-10 pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
      <div className="mx-auto flex w-full max-w-md justify-end">
        <div role="group" aria-label={t("lang.switch")} className="flex h-11 items-center rounded-ctl bg-white/10 p-1 text-[13px] font-bold">
          {(["en", "bn"] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={cx("h-full min-w-[44px] rounded-xl px-2 transition-all duration-200", lang === l ? "bg-white text-navy" : "text-white/60")}>{l === "en" ? "EN" : "বাং"}</button>)}
        </div>
      </div>
      <div className="stagger mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-8">
        <img src="/logo.png" alt="Reachora" className="h-24 w-24 rounded-3xl" />
        <h1 className="mt-8 text-[32px] font-bold leading-[1.2] md:text-4xl">{t("h.title")}</h1>
        <p className="mt-3 text-base leading-relaxed text-white/70">{t("h.sub")}</p>
        {error && <p className="mt-5 rounded-ctl border border-bad/40 bg-bad/15 px-4 py-3 text-sm text-red-100">{t("h.fail")}</p>}
        <ul className="mt-8 space-y-3.5">
          {["h.f1", "h.f2", "h.f3"].map((k) => <li key={k} className="flex items-center gap-3 text-[15px] text-white/85"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><Icon n="check" size={15} /></span>{t(k)}</li>)}
        </ul>
        <div className="mt-10 flex flex-col gap-3">
          <a href="/api/auth/meta/login" className="btn btn-primary">{t("h.connect")}</a>
          <Link href="/dashboard" className="btn border border-white/20 text-white hover:bg-white/5">{t("h.open")}</Link>
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-md flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/50">
        <Link href="/privacy" className="min-h-[32px]">{t("privacy")}</Link><Link href="/terms" className="min-h-[32px]">{t("terms")}</Link><Link href="/data-deletion" className="min-h-[32px]">{t("deletion")}</Link>
      </div>
    </main>
  );
}
export default function HomeView({ error }: { error?: string }) { return <I18nProvider><View error={error} /></I18nProvider>; }
