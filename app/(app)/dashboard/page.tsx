"use client";
import { useEffect, useState } from "react";
import { useAccount } from "@/components/Shell";
import CampaignTable from "@/components/CampaignTable";
import { money } from "@/lib/meta";
import SpendChart from "@/components/SpendChart";

export default function Dashboard() {
  const { account, currency } = useAccount();
  const [d, setD] = useState<any>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!account) return;
    setLoading(true);
    fetch(`/api/meta/overview?account=${account}`).then((r) => r.json())
      .then((x) => (x.error ? setErr(x.error) : (setD(x), setErr(""))))
      .finally(() => setLoading(false));
  }, [account]);

  const t = d?.totals || { budget: 0, spent: 0, remaining: 0, impressions: 0, clicks: 0, reach: 0 };
  const pct = t.budget > 0 ? Math.min(100, (t.spent / t.budget) * 100) : 0;
  const ctr = t.impressions ? (t.clicks / t.impressions) * 100 : 0;
  const cpc = t.clicks ? t.spent / t.clicks : 0;
  const top = [...(d?.campaigns || [])].sort((a: any, b: any) => b.spent - a.spent).slice(0, 5);

  return (
    <>
      <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-sm text-slate-500">All-time performance for the selected ad account.</p></div>
      {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      {loading && <p className="text-sm text-slate-500">Loading your data...</p>}

      <section className="rounded-2xl bg-navy p-5 text-white md:p-6">
        <h2 className="text-sm text-slate-300">Total campaign budget</h2>
        <p className="mt-1 text-3xl font-bold md:text-4xl">{money(t.budget, currency)}</p>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gradient-to-r from-azure to-brand" style={{ width: `${pct}%` }} /></div>
        <p className="mt-2 text-sm text-slate-300">{pct.toFixed(1)}% of your budget is used</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-slate-300">Used</p><p className="text-xl font-semibold text-amber">{money(t.spent, currency)}</p></div>
          <div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-slate-300">Remaining</p><p className="text-xl font-semibold text-brand">{money(t.remaining, currency)}</p></div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Reach", t.reach.toLocaleString()], ["Impressions", t.impressions.toLocaleString()], ["Clicks", t.clicks.toLocaleString()], ["CTR", `${ctr.toFixed(2)}%`], ["Avg. CPC", money(cpc, currency)], ["Campaigns", String(d?.campaigns?.length || 0)]].map(([k, v]) => (
          <div key={k} className="rounded-xl border bg-white p-4"><p className="text-xs text-slate-500">{k}</p><p className="mt-1 text-lg font-semibold">{v}</p></div>
        ))}
      </section>

      <SpendChart account={account} currency={currency} />

      <section className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="font-semibold">Top campaigns by spend</h2><a href="/campaigns" className="text-sm font-medium text-azure">Create campaign</a></div>
        <CampaignTable rows={top} currency={currency} />
        <p className="text-xs text-slate-500">Budget counts campaigns with a campaign-level budget. Daily budgets are multiplied by the days since the campaign started.</p>
      </section>
    </>
  );
}
