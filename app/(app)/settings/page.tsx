"use client";
import FbSwitcher, { useFbT } from "@/components/FbSwitcher";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import NotifySettings from "@/components/NotifySettings";
import { Field, Icon, PageHead, Segmented, Sheet, Switch } from "@/components/ui";
import { PinPad, clearPin, hasPin, savePin } from "@/components/AppLock";
import { getTheme, setTheme, type Theme } from "@/lib/theme";
import { exportAll, importAll, KEYS } from "@/lib/store";
import BackupSheet from "@/components/BackupSheet";
import Link from "next/link";

export default function Settings() {
  const { accounts, account, pick, client, setClient } = useAccount();
  const { t, lang, setLang, rate, setRate } = useI18n();
  const fbt = useFbT();
  const me = useApi("/api/meta/me");
  const pages = useApi("/api/meta/pages");
  const perms = useApi("/api/meta/permissions");
  const [backup, setBackup] = useState(false);
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setPrefs(JSON.parse(localStorage.getItem("reachora_prefs") || "{}")); } catch {} }, []);
  const isOn = (k: string) => prefs[k] !== false; // alerts and summaries are on unless switched off
  const flip = (k: string) => { const n = { ...prefs, [k]: !isOn(k) }; setPrefs(n); try { localStorage.setItem("reachora_prefs", JSON.stringify(n)); } catch {} };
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

        <section className="card space-y-3 p-5">
          <h2 className="text-base font-bold">{fbt("fb.title")}</h2>
          <FbSwitcher />
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="text-base font-bold">{t("s.perms")}</h2>
          <ul className="space-y-2 text-sm">
            {([["pages_manage_posts", "s.p_post"], ["pages_manage_engagement", "s.p_comment"], ["pages_messaging", "s.p_msg"], ["ads_management", "s.p_ads"]] as const).map(([k, label]) => {
              const on = ((perms.data?.granted || []) as string[]).includes(k);
              return <li key={k} className="flex items-center justify-between gap-3"><span>{t(label)}</span><span className={`chip ${on ? "bg-ok/10 text-[#067647]" : "bg-canvas text-ink-soft"}`}>{perms.data ? (on ? t("s.on") : t("s.off")) : "…"}</span></li>;
            })}
          </ul>
          <a href="/api/auth/meta/login?scope=full" className="btn btn-ghost btn-sm w-full">{t("perm.btn")}</a>
        </section>

        <section className="card space-y-3 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold"><Icon n="eye" size={18} className="text-ink-soft" />{t("client.title")}</h2>
          <Switch checked={client} onChange={(v) => { if (v) { setClient(true); } else setClient(false); }} label={t("client.on")} hint={t("client.hint")} />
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
              <li key={a.id}><button type="button" onClick={() => pick(a.id)} className="flex w-full items-center gap-3 py-3.5 text-left transition-colors hover:bg-canvas/60">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas text-sm font-bold text-ink-soft">{a.name.trim().charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{a.name}</p><p className="truncate text-xs text-ink-mute">{a.id}</p></div>
                {a.id === account && <span className="chip bg-azure/10 text-azure"><Icon n="check" size={13} /></span>}
                <span className="chip bg-canvas text-ink-soft">{a.currency}</span>
              </button></li>
            ))}
          </ul>
        </section>

        <section className="card p-5">
          <h2 className="mb-2 text-base font-bold">{t("s.pages")}</h2>
          {pageList.length === 0 && <p className="py-4 text-sm text-ink-mute">{pages.error || t("s.nopages")}</p>}
          <ul className="divide-y divide-line">
            {pageList.map((p: any) => (
              <li key={p.id}><Link href={`/pages/${p.id}`} className="flex items-center gap-3 py-3.5 transition-colors hover:bg-canvas/60"><div className="min-w-0 flex-1"><p className="break-words text-[15px] font-semibold">{p.name}</p><p className="text-xs text-ink-mute">{p.id}</p></div><Icon n="chevron-right" size={18} className="shrink-0 text-ink-mute" /></Link></li>
            ))}
          </ul>
        </section>

        <NotifySettings isOn={isOn} flip={flip} />

        <section className="card p-5">
          <h2 className="mb-2 text-base font-bold">{t("s.notif")}</h2>
          <div className="divide-y divide-line">
            {([["ad_status", "s.n1"], ["low_balance", "s.n2"], ["weekly", "s.n3"], ["daily", "s.n4"]] as const).map(([k, label]) => <div key={k} className="py-2.5"><Switch checked={isOn(k)} onChange={() => flip(k)} label={t(label)} /></div>)}
          </div>
          <p className="mt-2 text-xs text-ink-mute">{t("s.device")}</p>
        </section>

        <section className="card p-5">
          <h2 className="text-base font-bold">{t("s.team")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("s.teamtxt")}</p>
          <a className="btn btn-ghost btn-sm mt-3" href="https://business.facebook.com/settings/people" target="_blank" rel="noreferrer">{t("s.teamlink")}<Icon n="external" size={15} /></a>
        </section>
      </div>

      <section className="card mt-5 space-y-3 p-5">
        <h2 className="text-base font-bold">{t("s.data")}</h2>
        <p className="text-sm text-ink-soft">{t("s.datahint")}</p>
        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-ghost btn-sm" onClick={() => setBackup(true)}><Icon n="download" size={16} />{t("s.backup")}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { try { localStorage.removeItem(KEYS.onboarded); } catch {} window.dispatchEvent(new Event("reachora:guide")); }}><Icon n="info" size={16} />{t("s.guide")}</button>
        </div>
      </section>

      <BackupSheet open={backup} onClose={() => setBackup(false)} title={t("s.backup")} filename="reachora-backup.json" getText={exportAll} onRestore={(text) => { const n = importAll(text); setTimeout(() => window.location.reload(), 900); return `${n} ${t("bk.restored")}`; }} />

      <Sheet open={!!step} onClose={() => { setStep(""); setFirst(""); }} title={t("s.lock")}>
        <PinPad title={step === "again" ? t("s.lockagain") : t("s.lockset")} error={lockErr} onDone={onPin} />
      </Sheet>
    </>
  );
}
