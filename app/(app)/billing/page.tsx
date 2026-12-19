"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import { Field, Icon, PageHead, Stat } from "@/components/ui";

export default function Billing() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const { data: d, error, reload } = useApi(account ? `/api/meta/billing?account=${account}` : null);
  const [cap, setCap] = useState(""); const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false);
  const m = (v: any) => money(Number(v || 0) / 100, d?.currency || currency);
  const capN = Number(d?.spend_cap || 0), spent = Number(d?.amount_spent || 0);
  const hub = `https://business.facebook.com/billing_hub/payment_settings?asset_id=${account.replace("act_", "")}`;
  async function save() {
    setBusy(true); setMsg(""); setBad(false);
    try { await api("/api/meta/billing", { account, spendCap: cap }); setMsg(t("bl.saved")); reload(); } catch (e: any) { setMsg(e.message); setBad(true); }
    setBusy(false);
  }
  return (
    <>
      <PageHead title={t("bl.title")} sub={t("bl.sub")} action={<a href={hub} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm md:min-h-[48px] md:px-5 md:text-[15px]"><Icon n="plus" size={18} />{t("bl.add")}</a>} />
      {error && <p className="alert-bad">{error}</p>}
      {msg && <p className={bad ? "alert-bad" : "alert-ok"}>{msg}</p>}
      <section className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("bl.spent")} value={m(spent)} />
        <Stat label={t("bl.due")} value={m(d?.balance)} tone="amber" />
        <Stat label={t("bl.limit")} value={capN ? m(capN) : t("bl.nolimit")} />
        <Stat label={t("bl.limitleft")} value={capN ? m(capN - spent) : "-"} tone="ok" />
      </section>
      <section className="card flex items-start gap-4 p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n="billing" size={22} /></span>
        <div className="min-w-0">
          <h2 className="text-base font-bold">{t("bl.method")}</h2>
          <p className="mt-0.5 text-sm text-ink-soft">{d?.funding_source_details?.display_string || t("bl.nomethod")}</p>
          <p className="mt-2 text-xs text-ink-mute">{t("bl.invoices")} <a className="font-semibold text-azure underline" href={hub.replace("payment_settings", "payment_activity")} target="_blank" rel="noreferrer">{t("bl.metabilling")}</a>.</p>
        </div>
      </section>
      <section className="card space-y-4 p-5">
        <h2 className="text-base font-bold">{t("bl.set")}</h2>
        <Field label={`${t("bl.inlimit")} ${currency}`}><input className="field" type="number" min="0" inputMode="decimal" value={cap} onChange={(e) => setCap(e.target.value)} /></Field>
        <button className="btn btn-primary w-full md:w-auto" disabled={busy || !cap} onClick={save}>{t("bl.save")}</button>
      </section>
    </>
  );
}
