"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Shell";
import { useApi, card, inp } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
const PREFS = [["ad_status", "Email me when an ad is approved or rejected"], ["low_balance", "Alert me when my balance is low"], ["weekly", "Send a weekly performance summary"]];
export default function Settings() {
  const { accounts } = useAccount();
  const { t, lang, setLang, rate, setRate } = useI18n();
  const me = useApi("/api/meta/me");
  const pages = useApi("/api/meta/pages");
  const [prefs, setPrefs] = useState<Record<string, boolean>>({});
  useEffect(() => { try { setPrefs(JSON.parse(localStorage.getItem("reachora_prefs") || "{}")); } catch {} }, []);
  const flip = (k: string) => { const n = { ...prefs, [k]: !prefs[k] }; setPrefs(n); localStorage.setItem("reachora_prefs", JSON.stringify(n)); };
  return (
    <>
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-slate-500">Your connection, ad accounts and preferences.</p></div>
      <section className={card + " space-y-1"}><h2 className="font-semibold">Profile</h2>
        <p className="text-sm">{me.data?.name || "Not connected"}</p><p className="text-sm text-slate-500">{me.data?.email || ""}</p>
        <div className="flex gap-4 pt-2 text-sm font-medium"><a href="/api/auth/meta/login" className="text-azure">Reconnect Meta</a><a href="/api/auth/logout" className="text-red-600">Log out</a></div></section>
      <section className={card + " space-y-3"}><h2 className="font-semibold">{t("s.lang")}</h2>
        <div className="flex gap-2">{(["en", "bn"] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={`rounded-lg border px-4 py-2 text-sm font-medium ${lang === l ? "bg-azure text-white" : "bg-white"}`}>{l === "en" ? "English" : "বাংলা"}</button>)}</div>
        <label className="block space-y-1 text-sm"><span className="font-medium">{t("s.rate")}</span><input type="number" min="1" className={inp} value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label></section>
      <section className={card + " space-y-2"}><h2 className="font-semibold">Ad accounts</h2>
        {accounts.length === 0 && <p className="text-sm text-slate-500">No ad accounts found.</p>}
        {accounts.map((a) => <div key={a.id} className="flex justify-between border-b pb-2 text-sm last:border-0"><span className="font-medium">{a.name}</span><span className="text-slate-500">{a.id} · {a.currency}</span></div>)}</section>
      <section className={card + " space-y-2"}><h2 className="font-semibold">Facebook pages</h2>
        {(pages.data?.data || []).length === 0 && <p className="text-sm text-slate-500">{pages.error || "No pages found."}</p>}
        {(pages.data?.data || []).map((p: any) => <p key={p.id} className="text-sm">{p.name} <span className="text-slate-500">({p.id})</span></p>)}</section>
      <section className={card + " space-y-3"}><h2 className="font-semibold">Notifications</h2>
        {PREFS.map(([k, label]) => <label key={k} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!prefs[k]} onChange={() => flip(k)} />{label}</label>)}
        <p className="text-xs text-slate-500">Saved on this device.</p></section>
      <section className={card}><h2 className="font-semibold">Team</h2><p className="mt-1 text-sm text-slate-600">Team members and roles are managed in <a className="text-azure underline" href="https://business.facebook.com/settings/people" target="_blank" rel="noreferrer">Meta Business Settings</a>.</p></section>
    </>
  );
}
