"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { BL, ACCOUNT_STATUS, DISABLE_REASON } from "@/lib/i18n-billing";
import { money } from "@/lib/meta";
import { useLocal } from "@/lib/store";
import { openLink } from "@/lib/openLink";
import Money from "@/components/Money";
import { Field, Icon, PageHead, Ring, Sheet, Stat } from "@/components/ui";

type Card = { bin: string; nick: string };

export default function Billing() {
  const { account, currency } = useAccount();
  const { t, lang } = useI18n();
  const T = (k: string) => (BL[lang] || BL.en)[k] ?? BL.en[k] ?? k;
  const bill = useApi(account ? `/api/meta/billing?account=${account}` : null);
  const week = useApi(account ? `/api/meta/insights?account=${account}&summary=1&preset=last_7d` : null);
  const d = bill.data;
  const cur: string = d?.currency || currency;
  const m = (v: number) => money(v, cur);
  const minor = (v: any) => Number(v || 0) / 100;
  const due = minor(d?.balance), spent = minor(d?.amount_spent), cap = minor(d?.spend_cap), thr = minor(d?.threshold);
  const hub = `https://business.facebook.com/billing_hub/payment_settings?asset_id=${account.replace("act_", "")}`;

  const [capIn, setCapIn] = useState("");
  const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false);
  const [cards, setCards] = useLocal<Record<string, Card>>("reachora_cards", {});
  const [binOpen, setBinOpen] = useState(false);
  const [binIn, setBinIn] = useState(""); const [nickIn, setNickIn] = useState(""); const [binErr, setBinErr] = useState("");
  const [copied, setCopied] = useState(false);
  const card: Card = cards[account] || { bin: "", nick: "" };

  // How full is the threshold (or, if there is none, the spend limit)?
  const pct = thr > 0 ? (due / thr) * 100 : cap > 0 ? (spent / cap) * 100 : 0;
  const spend7 = Number(week.data?.data?.[0]?.spend || 0), avg = spend7 / 7;
  const daysToThr = thr > due && avg > 0 ? (thr - due) / avg : null;
  const daysToCap = cap > spent && avg > 0 ? (cap - spent) / avg : null;
  const shown = (n: number) => (n < 1 ? "<1" : String(Math.round(n)));

  const st = ACCOUNT_STATUS[Number(d?.account_status)];
  const stTone = st?.[2] === "ok" ? "bg-ok/25 text-white" : st?.[2] === "bad" ? "bg-bad/40 text-white" : "bg-amber/40 text-white";
  const reason = DISABLE_REASON[Number(d?.disable_reason)];
  const pay: string = d?.funding_source_details?.display_string || "";
  const last4 = (pay.match(/(\d{4})\s*$/) || [])[1] || "";
  const brand = pay.replace(/[\s*•.]*\d{4}\s*$/, "").trim();

  async function run(fn: () => Promise<unknown>, okMsg: string) {
    setBusy(true); setMsg(""); setBad(false);
    try { await fn(); setMsg(okMsg); setCapIn(""); bill.reload(); } catch (e: any) { setMsg(e.message); setBad(true); }
    setBusy(false);
  }
  const saveCap = () => { if (!(Number(capIn) > 0)) { setMsg(T("lim.bad")); setBad(true); return; } run(() => api("/api/meta/billing", { account, spendCap: capIn }), t("bl.saved")); };
  const removeCap = () => run(() => api("/api/meta/billing", { account, reset: true }), T("lim.removed"));

  const openBin = () => { setBinIn(card.bin); setNickIn(card.nick); setBinErr(""); setBinOpen(true); };
  const saveBin = () => {
    const b = binIn.trim();
    if (b && !/^\d{6,8}$/.test(b)) { setBinErr(T("pm.binbad")); return; }
    const next = { ...cards };
    if (!b && !nickIn.trim()) delete next[account]; else next[account] = { bin: b, nick: nickIn.trim().slice(0, 40) };
    setCards(next); setBinOpen(false);
  };
  const copyId = async () => { try { await navigator.clipboard.writeText(account); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {} };

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="flex items-start justify-between gap-4 py-3 text-sm"><dt className="shrink-0 text-ink-soft">{label}</dt><dd className="min-w-0 break-words text-right font-semibold">{children}</dd></div>
  );

  return (
    <>
      <PageHead title={t("bl.title")} sub={t("bl.sub")} action={<button type="button" onClick={() => openLink(hub)} className="btn btn-primary btn-sm md:min-h-[48px] md:px-5 md:text-[15px]"><Icon n="plus" size={18} />{t("bl.add")}</button>} />
      {bill.error && <p className="alert-bad">{bill.error}</p>}
      {msg && <p className={bad ? "alert-bad" : "alert-ok"}>{msg}</p>}

      <div className="stagger space-y-5">
        <section className="overflow-hidden rounded-xl2 bg-navy p-5 text-white md:p-6">
          <div className="flex items-center gap-5">
            <Ring pct={pct} size={116} stroke={11}><p className="text-xl font-bold tabular-nums">{Math.round(pct)}%</p></Ring>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-white/70">{T("hero.due")}</p>
              <p className="mt-1 break-words text-3xl font-bold tabular-nums"><Money n={due} animate /></p>
              <p className="mt-1 text-xs text-white/60">{thr > 0 ? `${T("hero.ofthr")} (${m(thr)})` : cap > 0 ? `${T("hero.ofcap")} (${m(cap)})` : T("hero.none")}</p>
            </div>
          </div>
          {st && <p className="mt-4"><span className={cx("chip", stTone)}><span className={cx("h-1.5 w-1.5 rounded-full bg-white", st[2] === "ok" && "animate-dot")} />{lang === "bn" ? st[1] : st[0]}</span></p>}
        </section>

        <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Stat label={t("bl.spent")} value={m(spent)} />
          <Stat label={t("bl.due")} value={m(due)} tone="amber" />
          <Stat label={T("thr.of")} value={thr > 0 ? m(thr) : "-"} tone="azure" />
          <Stat label={t("bl.limit")} value={cap ? m(cap) : t("bl.nolimit")} />
          <Stat label={t("bl.limitleft")} value={cap ? m(Math.max(0, cap - spent)) : "-"} tone="ok" />
          <Stat label={T("info.mindaily")} value={d?.min_daily_budget ? m(minor(d.min_daily_budget)) : "-"} />
        </section>

        <section className="card space-y-3 p-5">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n="target" size={20} /></span><h2 className="text-base font-bold">{T("thr.title")}</h2></div>
          {thr > 0 ? (
            <>
              <div className="h-2.5 overflow-hidden rounded-full bg-canvas"><div className="h-full rounded-full bg-gradient-to-r from-azure to-brand transition-[width] duration-700" style={{ width: `${Math.min(100, pct)}%` }} /></div>
              <div className="flex justify-between text-sm"><span className="text-ink-soft">{T("thr.now")}: <b className="text-ink">{m(due)}</b></span><span className="text-ink-soft">{T("thr.of")}: <b className="text-ink">{m(thr)}</b></span></div>
              <p className="text-sm">{T("thr.left")}: <b>{m(Math.max(0, thr - due))}</b>{daysToThr !== null && <span className="text-ink-soft"> · {T("thr.eta")} {shown(daysToThr)} {T("thr.days")}</span>}</p>
            </>
          ) : <p className="text-sm text-ink-soft">{T("thr.none")}</p>}
          <p className="text-xs text-ink-mute">{T("thr.desc")}</p>
        </section>

        <section className="card space-y-4 p-5">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n="billing" size={22} /></span>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold">{t("bl.method")}</h2>
              {pay ? (
                <p className="mt-0.5 text-sm text-ink-soft">{brand || pay}{last4 && <> {T("pm.ending")} <b className="tabular-nums text-ink">{last4}</b></>}</p>
              ) : <p className="mt-0.5 text-sm text-ink-soft">{t("bl.nomethod")}</p>}
            </div>
          </div>
          <div className="rounded-ctl bg-canvas p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink-soft">{T("pm.bin")}{card.nick ? ` · ${card.nick}` : ""}</p>
                <p className="mt-0.5 text-base font-bold tabular-nums">{card.bin || <span className="text-sm font-medium text-ink-mute">{T("pm.binnone")}</span>}</p>
              </div>
              <button type="button" onClick={openBin} className="btn btn-ghost btn-sm shrink-0">{card.bin || card.nick ? T("pm.binedit") : T("pm.binadd")}</button>
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button type="button" onClick={() => openLink(hub)} className="btn btn-primary btn-sm"><Icon n="lock" size={16} />{T("pm.manage")}</button>
            <button type="button" onClick={() => openLink(hub.replace("payment_settings", "payment_activity"))} className="btn btn-ghost btn-sm"><Icon n="note" size={16} />{T("pm.invoices")}</button>
          </div>
          <p className="text-xs text-ink-mute">{T("pm.secure")}</p>
        </section>

        <section className="card space-y-3 p-5">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n="reports" size={20} /></span><h2 className="text-base font-bold">{T("pace.title")}</h2></div>
          {avg > 0 ? (
            <dl className="divide-y divide-line">
              <Row label={T("pace.avg")}>{m(avg)}</Row>
              {daysToCap !== null && <Row label={T("pace.limit")}>{shown(daysToCap)} {T("thr.days")}</Row>}
            </dl>
          ) : <p className="text-sm text-ink-soft">{T("pace.nodata")}</p>}
        </section>

        <section className="card space-y-4 p-5">
          <h2 className="text-base font-bold">{t("bl.set")}</h2>
          <Field label={`${t("bl.inlimit")} ${cur}`}><input className="field" type="number" min="0" inputMode="decimal" value={capIn} onChange={(e) => setCapIn(e.target.value)} /></Field>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <button className="btn btn-primary" disabled={busy || !capIn} onClick={saveCap}>{t("bl.save")}</button>
            {cap > 0 && <button className="btn btn-ghost" disabled={busy} onClick={removeCap}>{T("lim.remove")}</button>}
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-1 text-base font-bold">{T("info.title")}</h2>
          <dl className="divide-y divide-line">
            <Row label={T("info.id")}><button type="button" onClick={copyId} className="inline-flex items-center gap-1.5">{account}<Icon n={copied ? "check" : "copy"} size={15} className={copied ? "check-pop text-ok" : "text-ink-mute"} /></button></Row>
            {d?.name && <Row label={T("info.name")}>{d.name}</Row>}
            {d?.business?.name && <Row label={T("info.business")}>{d.business.name}</Row>}
            <Row label={T("info.currency")}>{cur}</Row>
            {d?.timezone_name && <Row label={T("info.tz")}>{d.timezone_name}</Row>}
            {d?.is_prepay_account !== undefined && <Row label={T("info.type")}>{d.is_prepay_account ? T("info.prepaid") : T("info.postpaid")}</Row>}
            {d?.created_time && <Row label={T("info.created")}>{new Date(d.created_time).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}</Row>}
            {st && <Row label={T("info.status")}>{lang === "bn" ? st[1] : st[0]}</Row>}
            {reason && <Row label={T("info.reason")}>{lang === "bn" ? reason[1] : reason[0]}</Row>}
          </dl>
        </section>
      </div>

      <Sheet open={binOpen} onClose={() => setBinOpen(false)} title={T("pm.bin")}>
        <div className="space-y-4 px-2 pb-3 pt-1">
          <p className="text-sm text-ink-soft">{T("pm.binhint")}</p>
          <Field label={T("pm.binlabel")}><input className="field tabular-nums" inputMode="numeric" maxLength={8} value={binIn} onChange={(e) => { setBinIn(e.target.value.replace(/\D/g, "")); setBinErr(""); }} placeholder="412345" /></Field>
          <Field label={T("pm.nick")}><input className="field" maxLength={40} value={nickIn} onChange={(e) => setNickIn(e.target.value)} /></Field>
          {binErr && <p className="alert-bad">{binErr}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-ghost" onClick={() => { setBinIn(""); setNickIn(""); const n = { ...cards }; delete n[account]; setCards(n); setBinOpen(false); }}>{T("pm.remove")}</button>
            <button type="button" className="btn btn-primary" onClick={saveBin}>{t("bl.save")}</button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
