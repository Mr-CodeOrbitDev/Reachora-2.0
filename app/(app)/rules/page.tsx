"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import ErrorBox from "@/components/ErrorBox";
import { Skeleton } from "@/components/Skeleton";
import { useUndo } from "@/components/Undo";
import { Empty, Field, Icon, PageHead, Picker, Segmented, Sheet, Switch } from "@/components/ui";

const METRICS = ["cpc", "cpm", "ctr", "frequency", "spent", "clicks", "impressions"];
const MONEY = ["cpc", "cpm", "spent"];
type R = { name: string; entity: string; metric: string; operator: string; value: string; minSpend: string; time: string; action: string; every: string };
const BLANK: R = { name: "", entity: "CAMPAIGN", metric: "cpc", operator: "gt", value: "", minSpend: "", time: "last_7d", action: "pause", every: "daily" };
// One-tap starting points.
const QUICK: { key: string; rule: Partial<R> }[] = [
  { key: "q1", rule: { metric: "cpc", operator: "gt", time: "last_7d", action: "pause" } },
  { key: "q2", rule: { metric: "spent", operator: "gt", time: "lifetime", action: "notify" } },
  { key: "q3", rule: { metric: "frequency", operator: "gt", value: "3", time: "last_7d", action: "pause" } },
  { key: "q4", rule: { metric: "ctr", operator: "lt", value: "0.5", minSpend: "2", time: "last_3d", action: "notify" } },
];

// Reads a saved rule back into a plain sentence.
function describe(r: any, t: (k: string) => string, currency: string) {
  try {
    const filters: any[] = JSON.parse(typeof r.evaluation_spec === "string" ? r.evaluation_spec : JSON.stringify(r.evaluation_spec)).filters || [];
    const m = filters.find((f) => METRICS.includes(f.field) && f.field !== "entity_type" && f.field !== "time_preset" && !(f.field === "spent" && filters.some((x) => x !== f && METRICS.includes(x.field) && x.field !== "spent")));
    const ent = filters.find((f) => f.field === "entity_type")?.value;
    const time = filters.find((f) => f.field === "time_preset")?.value;
    const exec = (typeof r.execution_spec === "string" ? JSON.parse(r.execution_spec) : r.execution_spec)?.execution_type;
    const val = m ? (MONEY.includes(m.field) ? `${(Number(m.value) / 100).toFixed(2)} ${currency}` : String(m.value)) : "";
    const act = exec === "PAUSE" ? t("ru.a_pause") : exec === "UNPAUSE" ? t("ru.a_resume") : t("ru.a_notify");
    return `${t("ru.if")} ${ent ? nice(ent) : ""} ${m ? t(`ru.m_${m.field}`) : ""} ${m?.operator === "LESS_THAN" ? "<" : ">"} ${val}${time ? ` (${nice(time)})` : ""} → ${act}`;
  } catch { return ""; }
}
const nice = (s: string) => String(s).replace(/_/g, " ").toLowerCase();

export default function Rules() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const toast = useUndo();
  const rules = useApi(account ? `/api/meta/rules?account=${account}` : null);
  const [r, setR] = useState<R | null>(null);
  const [del, setDel] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const list: any[] = rules.data?.data || [];
  const up = (p: Partial<R>) => setR((x) => (x ? { ...x, ...p } : x));
  const ok = !!r && r.name.trim().length > 0 && r.value !== "" && Number(r.value) >= 0;

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true); setErr("");
    try { await fn(); toast(msg); rules.reload(); setR(null); setDel(null); } catch (e: any) { setErr(e.message); }
    setBusy(false);
  };
  const create = () => r && run(() => api("/api/meta/rules", { account, ...r }), t("ru.created"));
  const flip = (x: any) => run(() => api("/api/meta/rules", { id: x.id, status: x.status === "ENABLED" ? "DISABLED" : "ENABLED" }), x.status === "ENABLED" ? t("ru.off") : t("ru.on"));
  const remove = () => del && run(async () => { const res = await fetch(`/api/meta/rules?id=${del.id}`, { method: "DELETE" }); const d = await res.json(); if (d.error) throw new Error(d.error); }, t("ru.deleted"));

  return (
    <>
      <PageHead title={t("ru.title")} sub={t("ru.sub")} action={<button className="btn btn-primary btn-sm md:min-h-[48px] md:px-5" onClick={() => setR({ ...BLANK })}><Icon n="plus" size={18} />{t("ru.new")}</button>} />
      <p className="alert-ok text-xs leading-relaxed">{t("ru.note")}</p>
      <ErrorBox error={err || rules.error} />

      <section className="space-y-3">
        <h2 className="text-sm font-bold text-ink-soft">{t("ru.quick")}</h2>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {QUICK.map((q) => (
            <button key={q.key} type="button" onClick={() => setR({ ...BLANK, name: t(`ru.${q.key}`), ...q.rule })} className="card flex items-start gap-3 p-3.5 text-left transition-colors hover:bg-canvas active:scale-[.99]">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-azure/10 text-azure"><Icon n="bot" size={20} /></span>
              <span className="min-w-0"><span className="block text-sm font-bold">{t(`ru.${q.key}`)}</span><span className="block text-xs text-ink-soft">{t(`ru.${q.key}d`)}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">{t("ru.mine")}</h2>
        {rules.loading && !rules.data && <Skeleton className="h-20 rounded-xl2" />}
        {rules.data && list.length === 0 && <Empty icon="bot" text={t("ru.empty")} />}
        <div className="stagger space-y-3">
          {list.map((x) => (
            <article key={x.id} className="card space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0"><h3 className="break-words text-[15px] font-bold">{x.name}</h3><p className="mt-0.5 break-words text-xs text-ink-soft">{describe(x, t, currency)}</p></div>
                <span className={cx("chip shrink-0", x.status === "ENABLED" ? "bg-ok/10 text-[#067647]" : "bg-canvas text-ink-soft")}>{x.status === "ENABLED" ? t("ru.active") : t("ru.paused")}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1"><Switch checked={x.status === "ENABLED"} onChange={() => flip(x)} label={x.status === "ENABLED" ? t("ru.runon") : t("ru.runoff")} /></div>
                <button className="btn btn-sm btn-danger" aria-label={t("c.delete")} onClick={() => setDel(x)}><Icon n="trash" size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Sheet open={!!r} onClose={() => setR(null)} title={t("ru.new")}>
        {r && (
          <div className="space-y-4 px-2 pb-3 pt-1">
            <Field label={t("t.rulename")}><input className="field" value={r.name} onChange={(e) => up({ name: e.target.value })} /></Field>
            <Field label={t("ru.apply")}><Picker value={r.entity} onChange={(v) => up({ entity: v })} options={[{ value: "CAMPAIGN", label: t("ru.e_campaign") }, { value: "ADSET", label: t("ru.e_adset") }, { value: "AD", label: t("ru.e_ad") }]} placeholder="" title={t("ru.apply")} /></Field>
            <Field label={t("ru.metric")}><Picker value={r.metric} onChange={(v) => up({ metric: v })} options={METRICS.map((m) => ({ value: m, label: t(`ru.m_${m}`) }))} placeholder="" title={t("ru.metric")} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <div><span className="label">{t("ru.is")}</span><Segmented value={r.operator} onChange={(v) => up({ operator: v })} options={[["gt", t("ru.above")], ["lt", t("ru.below")]]} /></div>
              <Field label={`${t("ru.value")}${MONEY.includes(r.metric) ? ` (${currency})` : ""}`}><input type="number" min="0" step="0.01" inputMode="decimal" className="field" value={r.value} onChange={(e) => up({ value: e.target.value })} /></Field>
            </div>
            {r.metric !== "spent" && <Field label={`${t("ru.minspend")} (${currency})`} hint={t("ru.minspendhint")}><input type="number" min="0" step="0.01" inputMode="decimal" className="field" value={r.minSpend} onChange={(e) => up({ minSpend: e.target.value })} /></Field>}
            <Field label={t("ru.time")}><Picker value={r.time} onChange={(v) => up({ time: v })} options={["today", "yesterday", "last_3d", "last_7d", "last_14d", "lifetime"].map((x) => ({ value: x, label: t(`ru.t_${x}`) }))} placeholder="" title={t("ru.time")} /></Field>
            <div><span className="label">{t("ru.then")}</span><Segmented value={r.action} onChange={(v) => up({ action: v })} options={[["pause", t("ru.a_pause")], ["notify", t("ru.a_notify")], ["resume", t("ru.a_resume")]]} /></div>
            <Field label={t("ru.every")}><Picker value={r.every} onChange={(v) => up({ every: v })} options={[{ value: "daily", label: t("ru.ev_daily") }, { value: "hourly", label: t("ru.ev_hourly") }, { value: "half", label: t("ru.ev_half") }]} placeholder="" title={t("ru.every")} /></Field>
            <div className="grid grid-cols-2 gap-3 pt-1"><button className="btn btn-ghost" onClick={() => setR(null)}>{t("c.cancel")}</button><button className="btn btn-primary" disabled={!ok || busy} onClick={create}>{busy ? "..." : t("ru.create")}</button></div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!del} onClose={() => setDel(null)} title={t("ru.delq")}>
        <div className="space-y-4 px-2 pb-2 pt-1"><p className="break-words rounded-ctl bg-canvas px-3.5 py-2.5 text-sm font-semibold">{del?.name}</p><div className="grid grid-cols-2 gap-3"><button className="btn btn-ghost" onClick={() => setDel(null)}>{t("c.cancel")}</button><button className="btn bg-bad text-white" disabled={busy} onClick={remove}>{t("c.delete")}</button></div></div>
      </Sheet>
    </>
  );
}
