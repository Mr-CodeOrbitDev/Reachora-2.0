"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useAccount } from "@/components/Shell";
import { cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import ErrorBox from "@/components/ErrorBox";
import MiniBars from "@/components/MiniBars";
import ShareBar from "@/components/ShareBar";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Field, Icon, PageHead, Picker, Segmented, Stat } from "@/components/ui";

const PRESETS = ["today", "yesterday", "last_7d", "last_30d", "this_month", "last_month", "maximum"];
const BREAK: [string, string][] = [["", "r.bycamp"], ["age", "r.age"], ["gender", "r.gender"], ["age,gender", "r.agegender"], ["region", "r.region"], ["country", "r.country"], ["publisher_platform", "r.platform"], ["impression_device", "r.device"]];
const HOUR = "hourly_stats_aggregated_by_advertiser_time_zone";

export default function Reports() {
  const { account, currency } = useAccount();
  const { t, lang } = useI18n();
  const router = useRouter();
  const [view, setView] = useState<"table" | "time">("table");
  const [preset, setPreset] = useState("last_30d");
  const [br, setBr] = useState("");
  const [metric, setMetric] = useState<"clicks" | "spend" | "impressions">("clicks");
  const { data, error, loading } = useApi(account && view === "table" ? `/api/meta/insights?account=${account}&preset=${preset}&breakdown=${br}` : null);
  const hourly = useApi(account && view === "time" ? `/api/meta/insights?account=${account}&preset=last_30d&breakdown=${HOUR}` : null);
  const daily = useApi(account && view === "time" ? `/api/meta/insights?account=${account}&preset=last_30d&daily=1` : null);

  const rows: any[] = data?.data || [];
  const multi = br.includes(",");
  const key = br ? (multi ? "age" : br) : "campaign_name";
  const label = (r: any) => (multi ? `${r.age} · ${r.gender}` : String(r[key] ?? ""));
  const cols = [multi ? "age,gender" : key, "spend", "impressions", "clicks", "reach", "ctr", "cpc"];
  const sum = (k: string) => rows.reduce((s, r) => s + Number(r[k] || 0), 0);
  const brName = t(BREAK.find((b) => b[0] === br)?.[1] || "r.bycamp");

  function exportCsv() {
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => `"${String(c === "age,gender" ? label(r) : r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `reachora-report-${preset}.csv`; a.click(); } catch {}
  }
  const head = [br ? brName : t("r.campaign"), t("r.spend"), t("r.impr"), t("r.clicks"), t("r.reach"), t("r.ctr"), t("r.cpc")];
  const summary = useMemo(() => {
    if (!rows.length) return "";
    const lines = rows.slice(0, 12).map((r) => `• ${label(r)}: ${money(Number(r.spend), currency)}, ${Number(r.clicks || 0)} ${t("r.clicks")}`);
    return `${t("r.title")} (${t(`r.${preset}`)})\n${t("r.spend")}: ${money(sum("spend"), currency)} · ${t("r.clicks")}: ${sum("clicks")} · ${t("r.reach")}: ${sum("reach")}\n\n${lines.join("\n")}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, currency, preset, lang]);

  // Best time: clicks (or spend) by hour of day and by weekday, last 30 days.
  const hours = useMemo(() => {
    const out = Array.from({ length: 24 }, (_, h) => ({ label: String(h), value: 0 }));
    ((hourly.data?.data || []) as any[]).forEach((r) => { const h = parseInt(String(r[HOUR] || "0"), 10); if (h >= 0 && h < 24) out[h].value += Number(r[metric] || 0); });
    return out;
  }, [hourly.data, metric]);
  const days = useMemo(() => {
    const out = Array.from({ length: 7 }, (_, d) => ({ label: new Date(2024, 0, 7 + d).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-US", { weekday: "short" }), value: 0 }));
    ((daily.data?.data || []) as any[]).forEach((r) => { const d = new Date(String(r.date_start) + "T12:00:00").getDay(); out[d].value += Number(r[metric] || 0); });
    return out;
  }, [daily.data, metric, lang]);
  const fmt = (n: number) => (metric === "spend" ? money(n, currency) : Math.round(n).toLocaleString());
  const bestH = hours.reduce((b, x) => (x.value > b.value ? x : b), hours[0]);
  const bestD = days.reduce((b, x) => (x.value > b.value ? x : b), days[0]);
  const hasTime = hours.some((h) => h.value > 0) || days.some((d) => d.value > 0);
  const hourLabel = (h: string) => `${String(h).padStart(2, "0")}:00`;

  return (
    <>
      <PageHead title={t("r.title")} sub={t("r.sub")} />
      <div className="no-print"><Segmented value={view} onChange={(v) => setView(v as "table" | "time")} options={[["table", t("r.v_table")], ["time", t("r.v_time")]]} /></div>

      {view === "table" && (
        <>
          <section className="card no-print grid gap-4 p-5 md:grid-cols-3 md:items-end">
            <Field label={t("r.period")}><Picker value={preset} onChange={setPreset} options={PRESETS.map((p) => ({ value: p, label: t("r." + p) }))} placeholder="" title={t("r.period")} /></Field>
            <Field label={t("r.breakdown")}><Picker value={br} onChange={setBr} options={BREAK.map(([v, k]) => ({ value: v, label: t(k) }))} placeholder="" title={t("r.breakdown")} /></Field>
            <button className="btn btn-ghost" disabled={!rows.length} onClick={exportCsv}><Icon n="download" size={18} />{t("r.export")}</button>
          </section>
          <ErrorBox error={error} />
          {loading && !data && <Skeleton className="h-48 rounded-xl2" />}
          {rows.length > 0 && (
            <>
              <div className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
                <Stat label={t("r.spend")} value={money(sum("spend"), currency)} tone="azure" />
                <Stat label={t("r.impr")} value={sum("impressions").toLocaleString()} />
                <Stat label={t("r.clicks")} value={sum("clicks").toLocaleString()} />
                <Stat label={t("r.reach")} value={sum("reach").toLocaleString()} />
              </div>
              <ShareBar text={summary} subject={t("r.title")} onPrint={() => window.print()} />
            </>
          )}
          {!loading && !rows.length ? <Empty icon="reports" text={t("r.nodata")} /> : (
            <div className="card overflow-x-auto">
              <table className="tbl w-full min-w-[680px] text-left">
                <thead><tr>{head.map((h, i) => <th key={i} className={i === 0 ? "sticky left-0 z-10" : ""}>{h}</th>)}</tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className={r.campaign_id ? "cursor-pointer" : ""} onClick={() => r.campaign_id && router.push(`/campaigns/${r.campaign_id}`)}>
                      <td className="sticky left-0 z-10 max-w-[200px] bg-white font-semibold">{label(r)}{r.campaign_id && <Icon n="chevron-right" size={14} className="ml-1 inline text-ink-mute" />}</td>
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
      )}

      {view === "time" && (
        <>
          <ErrorBox error={hourly.error || daily.error} />
          <div><span className="label">{t("r.show")}</span><Segmented value={metric} onChange={(v) => setMetric(v as typeof metric)} options={[["clicks", t("r.clicks")], ["spend", t("r.spend")], ["impressions", t("r.impr")]]} /></div>
          {(hourly.loading || daily.loading) && !hasTime && <Skeleton className="h-48 rounded-xl2" />}
          {!hourly.loading && !daily.loading && !hasTime && <Empty icon="reports" text={t("r.nodata")} />}
          {hasTime && (
            <>
              <section className="stagger grid grid-cols-2 gap-3">
                <div className="card p-4"><p className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft"><Icon n="trophy" size={14} className="text-amber" />{t("r.besthour")}</p><p className="mt-1.5 text-xl font-bold tabular-nums">{bestH.value > 0 ? hourLabel(bestH.label) : "—"}</p></div>
                <div className="card p-4"><p className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft"><Icon n="trophy" size={14} className="text-amber" />{t("r.bestday")}</p><p className="mt-1.5 text-xl font-bold">{bestD.value > 0 ? bestD.label : "—"}</p></div>
              </section>
              <section className="card p-5"><h2 className="mb-3 text-base font-bold">{t("r.byhour")}</h2><MiniBars items={hours.map((h) => ({ ...h, label: hourLabel(h.label) }))} format={fmt} labelEvery={4} /></section>
              <section className="card p-5"><h2 className="mb-3 text-base font-bold">{t("r.byday")}</h2><MiniBars items={days} format={fmt} /></section>
              <p className="text-xs text-ink-mute">{t("r.timenote")}</p>
            </>
          )}
        </>
      )}
    </>
  );
}
