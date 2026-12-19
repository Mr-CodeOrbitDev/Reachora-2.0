"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Field, Icon, PageHead, Picker, Stat } from "@/components/ui";

const PRESETS = ["today", "yesterday", "last_7d", "last_30d", "this_month", "last_month", "maximum"];
const BREAK: [string, string][] = [["", "r.bycamp"], ["age", "r.age"], ["gender", "r.gender"], ["publisher_platform", "r.platform"], ["impression_device", "r.device"]];
export default function Reports() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const [preset, setPreset] = useState("last_30d");
  const [br, setBr] = useState("");
  const { data, error, loading } = useApi(account ? `/api/meta/insights?account=${account}&preset=${preset}&breakdown=${br}` : null);
  const rows: any[] = data?.data || [];
  const key = br || "campaign_name";
  const cols = [key, "spend", "impressions", "clicks", "reach", "ctr", "cpc"];
  const sum = (k: string) => rows.reduce((s, r) => s + Number(r[k] || 0), 0);
  function exportCsv() {
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `reachora-report-${preset}.csv`; a.click();
  }
  const head = [br ? t(BREAK.find((b) => b[0] === br)![1]) : t("r.campaign"), t("r.spend"), t("r.impr"), t("r.clicks"), t("r.reach"), t("r.ctr"), t("r.cpc")];
  return (
    <>
      <PageHead title={t("r.title")} sub={t("r.sub")} />
      <section className="card grid gap-4 p-5 md:grid-cols-3 md:items-end">
        <Field label={t("r.period")}><Picker value={preset} onChange={setPreset} options={PRESETS.map((p) => ({ value: p, label: t("r." + p) }))} placeholder="" title={t("r.period")} /></Field>
        <Field label={t("r.breakdown")}><Picker value={br} onChange={setBr} options={BREAK.map(([v, k]) => ({ value: v, label: t(k) }))} placeholder="" title={t("r.breakdown")} /></Field>
        <button className="btn btn-ghost" disabled={!rows.length} onClick={exportCsv}><Icon n="download" size={18} />{t("r.export")}</button>
      </section>
      {error && <p className="alert-bad">{error}</p>}
      {loading && !data && <Skeleton className="h-48 rounded-xl2" />}
      {rows.length > 0 && (
        <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label={t("r.spend")} value={money(sum("spend"), currency)} tone="azure" />
          <Stat label={t("r.impr")} value={sum("impressions").toLocaleString()} />
          <Stat label={t("r.clicks")} value={sum("clicks").toLocaleString()} />
          <Stat label={t("r.reach")} value={sum("reach").toLocaleString()} />
        </div>
      )}
      {!loading && !rows.length ? <Empty icon="reports" text={t("r.nodata")} /> : (
        <div className="card overflow-x-auto">
          <table className="tbl w-full min-w-[680px] text-left">
            <thead><tr>{head.map((h, i) => <th key={i} className={i === 0 ? "sticky left-0 z-10" : ""}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className="sticky left-0 z-10 max-w-[200px] bg-white font-semibold">{r[key]}</td>
                  <td className="tabular-nums">{money(Number(r.spend), currency)}</td>
                  <td className="tabular-nums">{Number(r.impressions).toLocaleString()}</td>
                  <td className="tabular-nums">{Number(r.clicks || 0).toLocaleString()}</td>
                  <td className="tabular-nums">{Number(r.reach).toLocaleString()}</td>
                  <td className="tabular-nums">{Number(r.ctr || 0).toFixed(2)}</td>
                  <td className="tabular-nums">{money(Number(r.cpc || 0), currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
