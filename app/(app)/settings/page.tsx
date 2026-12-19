"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Field, Icon, PageHead, Segmented, Sheet, Switch } from "@/components/ui";
import { PinPad, clearPin, hasPin, savePin } from "@/components/AppLock";
import { getTheme, setTheme, type Theme } from "@/lib/theme";

export default function Settings() {
  const { accounts, account } = useAccount();
  const { t, lang, setLang, rate, setRate } = useI18n();
  const me = useApi("/api/meta/me");
  const pages = useApi("/api/meta/pages");
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setPrefs(JSON.parse(localStorage.getItem("reachora_prefs") || "{}")); } catch {} }, []);
  const flip = (k: string) => { const n = { ...prefs, [k]: !prefs[k] }; setPrefs(n); try { localStorage.setItem("reachora_prefs", JSON.stringify(n)); } catch {} };
  const [theme, setThemeState] = useState<Theme>("system");
  const [lockOn, setLockOn] = useState(false);
  const [step, setStep] = useState<"" | "first" | "again">("");
  const [first, setFirst] = useState("");
  const [lockErr, setLockErr] = useState("");
  useEffect(() => { setThemeState(getTheme()); setLockOn(hasPin()); }, []);
  const pickTheme = (v: string) => { setThemeState(v as Theme); setTheme(v as Theme); };
  const onPin = async (p: string) => {
    if (step === "first") { setFirst(p); setLockErr(""); setStep("again"); }
    else if (p === first) { await savePin(p); setLockOn(true); setStep(""); setFirst(""); }
    else { setLockErr(t("s.lockmis")); setStep("first"); }
  };
  const pageList: any[] = pages.data?.data || [];
  const name: string = me.data?.name || "";
  return (
    <>
      <PageHead title={t("s.title")} sub={t("s.sub")} />
      <div className="stagger space-y-5">
        <section className="card p-5">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-navy text-xl font-bold text-brand">{(name || "?").charAt(0).toUpperCase()}</span>
            <div className="min-w-0"><p className="truncate text-base font-bold">{name || t("s.notconn")}</p>{me.data?.email && <p className="truncate text-sm text-ink-soft">{me.data.email}</p>}</div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a href="/api/auth/meta/login" className="btn btn-ghost btn-sm text-azure">{t("s.reconnect")}</a>
            <a href="/api/auth/logout" className="btn btn-danger btn-sm"><Icon n="logout" size={16} />{t("nav.logout")}</a>
          </div>
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="text-base font-bold">{t("s.theme")}</h2>
          <Segmented value={theme} onChange={pickTheme} options={[["system", t("s.th.sys")], ["light", t("s.th.light")], ["dark", t("s.th.dark")]]} />
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold"><Icon n="lock" size={18} className="text-ink-soft" />{t("s.lock")}</h2>
          <Switch checked={lockOn} onChange={(v) => { if (v) { setLockErr(""); setStep("first"); } else { clearPin(); setLockOn(false); } }} label={t("s.lockon")} hint={t("s.lockhint")} />
        </section>

        <section className="card space-y-5 p-5">
          <h2 className="text-base font-bold">{t("s.lang")}</h2>
          <Segmented value={lang} onChange={(v) => setLang(v as "en" | "bn")} options={[["en", "English"], ["bn", "বাংলা"]]} />
          <Field label={t("s.rate")}><input type="number" min="1" inputMode="decimal" className="field" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></Field>
        </section>

        <section className="card p-5">
          <h2 className="mb-2 text-base font-bold">{t("s.accounts")}</h2>
          {accounts.length === 0 && <p className="py-4 text-sm text-ink-mute">{t("s.noaccounts")}</p>}
          <ul className="divide-y divide-line">
            {accounts.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-sm font-bold text-ink-soft">{a.name.trim().charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{a.name}</p><p className="truncate text-xs text-ink-mute">{a.id}</p></div>
                {a.id === account && <span className="chip bg-azure/10 text-azure"><Icon n="check" size={13} /></span>}
                <span className="chip bg-canvas text-ink-soft">{a.currency}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-2 text-base font-bold">{t("s.pages")}</h2>
          {pageList.length === 0 && <p className="py-4 text-sm text-ink-mute">{pages.error || t("s.nopages")}</p>}
          <ul className="divide-y divide-line">
            {pageList.map((p: any) => (
              <li key={p.id} className="py-3.5"><p className="break-words text-[15px] font-semibold">{p.name}</p><p className="text-xs text-ink-mute">{p.id}</p></li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-2 text-base font-bold">{t("s.notif")}</h2>
          <div className="divide-y divide-line">
            {([["ad_status", "s.n1"], ["low_balance", "s.n2"], ["weekly", "s.n3"]] as const).map(([k, label]) => <div key={k} className="py-2.5"><Switch checked={!!prefs[k]} onChange={() => flip(k)} label={t(label)} /></div>)}
          </div>
          <p className="mt-2 text-xs text-ink-mute">{t("s.device")}</p>
        </section>

        <section className="card p-5">
          <h2 className="text-base font-bold">{t("s.team")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("s.teamtxt")}</p>
          <a className="btn btn-ghost btn-sm mt-3" href="https://business.facebook.com/settings/people" target="_blank" rel="noreferrer">{t("s.teamlink")}<Icon n="external" size={15} /></a>
        </section>
      </div>

      <Sheet open={!!step} onClose={() => { setStep(""); setFirst(""); }} title={t("s.lock")}>
        <PinPad title={step === "again" ? t("s.lockagain") : t("s.lockset")} error={lockErr} onDone={onPin} />
      </Sheet>
    </>
  );
}
