"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, btn, card, errc } from "@/lib/api";
import { money } from "@/lib/meta";
export default function Billing() {
  const { account, currency } = useAccount();
  const { data: d, error, reload } = useApi(account ? `/api/meta/billing?account=${account}` : null);
  const [cap, setCap] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const m = (v: any) => money(Number(v || 0) / 100, d?.currency || currency);
  const capN = Number(d?.spend_cap || 0), spent = Number(d?.amount_spent || 0);
  const hub = `https://business.facebook.com/billing_hub/payment_settings?asset_id=${account.replace("act_", "")}`;
  async function save() {
    setBusy(true); setMsg("");
    try { await api("/api/meta/billing", { account, spendCap: cap }); setMsg("Spending limit saved."); reload(); } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Billing</h1><p className="text-sm text-slate-500">Balance, spending limit and payment method.</p></div>
        <a href={hub} target="_blank" rel="noreferrer" className={btn + " whitespace-nowrap"}>Add funds</a>
      </div>
      {(error || msg) && <p className={errc}>{error || msg}</p>}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Total spent", m(spent)], ["Balance due", m(d?.balance)], ["Spending limit", capN ? m(capN) : "No limit"], ["Limit remaining", capN ? m(capN - spent) : "-"]].map(([k, v]) => <div key={k} className={card}><p className="text-xs text-slate-500">{k}</p><p className="mt-1 text-lg font-semibold">{v}</p></div>)}
      </section>
      <section className={card + " space-y-1"}><h2 className="font-semibold">Payment method</h2><p className="text-sm text-slate-600">{d?.funding_source_details?.display_string || "No payment method found. Add one in Meta billing."}</p>
        <p className="text-xs text-slate-500">Invoices and transaction history are in <a className="text-azure underline" href={hub.replace("payment_settings", "payment_activity")} target="_blank" rel="noreferrer">Meta billing</a>.</p></section>
      <section className={card + " space-y-3"}><h2 className="font-semibold">Set spending limit</h2>
        <input className={inp} type="number" min="0" placeholder={`Limit in ${currency}`} value={cap} onChange={(e) => setCap(e.target.value)} />
        <button className={btn + " w-full sm:w-auto"} disabled={busy || !cap} onClick={save}>Save limit</button></section>
    </>
  );
}
