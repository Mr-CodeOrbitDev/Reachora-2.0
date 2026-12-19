"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { useApi, inp, btn, errc } from "@/lib/api";
import { money } from "@/lib/meta";
const PRESETS = [["today", "Today"], ["yesterday", "Yesterday"], ["last_7d", "Last 7 days"], ["last_30d", "Last 30 days"], ["this_month", "This month"], ["last_month", "Last month"], ["maximum", "All time"]];
const BREAK = [["", "By campaign"], ["age", "Age"], ["gender", "Gender"], ["publisher_platform", "Platform"], ["impression_device", "Device"]];
export default function Reports() {
  const { account, currency } = useAccount();
  const [preset, setPreset] = useState("last_30d");
  const [br, setBr] = useState("");
  const { data, error, loading } = useApi(account ? `/api/meta/insights?account=${account}&preset=${preset}&breakdown=${br}` : null);
  const rows: any[] = data?.data || [];
  const key = br || "campaign_name";
  const cols = [key, "spend", "impressions", "clicks", "reach", "ctr", "cpc"];
  function exportCsv() {
    const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `reachora-report-${preset}.csv`; a.click();
  }
  return (
    <>
      <div><h1 className="text-2xl font-bold">Reports</h1><p className="text-sm text-slate-500">Performance by campaign or audience breakdown.</p></div>
      <div className="grid gap-3 sm:grid-cols-3">
        <select className={inp} value={preset} onChange={(e) => setPreset(e.target.value)}>{PRESETS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        <select className={inp} value={br} onChange={(e) => setBr(e.target.value)}>{BREAK.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
        <button className={btn} disabled={!rows.length} onClick={exportCsv}>Export CSV</button>
      </div>
      {error && <p className={errc}>{error}</p>}
      {loading && <p className="text-sm text-slate-500">Loading report...</p>}
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[640px] text-left text-sm"><thead className="border-b bg-slate-50 text-slate-500"><tr>{["", "Spend", "Impressions", "Clicks", "Reach", "CTR %", "CPC"].map((h, i) => <th key={i} className="p-3 font-medium">{i === 0 ? (br ? BREAK.find((b) => b[0] === br)?.[1] : "Campaign") : h}</th>)}</tr></thead>
          <tbody>{!rows.length && <tr><td colSpan={7} className="p-4 text-center text-slate-500">No data for this period.</td></tr>}
            {rows.map((r, i) => <tr key={i} className="border-b last:border-0"><td className="p-3 font-medium">{r[key]}</td><td className="p-3">{money(Number(r.spend), currency)}</td><td className="p-3">{Number(r.impressions).toLocaleString()}</td><td className="p-3">{Number(r.clicks || 0).toLocaleString()}</td><td className="p-3">{Number(r.reach).toLocaleString()}</td><td className="p-3">{Number(r.ctr || 0).toFixed(2)}</td><td className="p-3">{money(Number(r.cpc || 0), currency)}</td></tr>)}</tbody></table>
      </div>
    </>
  );
}
