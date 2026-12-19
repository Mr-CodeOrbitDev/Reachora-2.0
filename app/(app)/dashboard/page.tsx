"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, btn, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import SpendChart from "@/components/SpendChart";
import Alerts from "@/components/Alerts";
import Money from "@/components/Money";
import { CardsSkeleton, Skeleton } from "@/components/Skeleton";

export default function Dashboard() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const { data: d, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);

  const tot = d?.totals || { budget: 0, spent: 0, remaining: 0 };
  const pct = tot.budget > 0 ? Math.min(100, (tot.spent / tot.budget) * 100) : 0;
  const all: any[] = d?.campaigns || [];
  const top = [...all].sort((a: any, b: any) => b.spent - a.spent).slice(0, 5);

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">{t("nav.dashboard")}</h1><p className="text-sm text-slate-500">{t("dash.sub")}</p></div>
        <Link href="/boost" className={btn + " whitespace-nowrap"}>{t("nav.boost")}</Link>
      </div>
      {error && <p className={errc}>{error}</p>}

      {loading && !d ? <Skeleton className="h-60" /> : (
        <section className="rounded-2xl bg-navy p-5 text-white md:p-6">
          <h2 className="text-sm text-slate-300">{t("dash.total")}</h2>
          <p className="mt-1 text-3xl font-bold md:text-4xl"><Money n={tot.budget} /></p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gradient-to-r from-azure to-brand" style={{ width: `${pct}%` }} /></div>
          <p className="mt-2 text-sm text-slate-300">{pct.toFixed(1)}% {t("dash.usedof")}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-slate-300">{t("c.used")}</p><p className="text-xl font-semibold text-amber"><Money n={tot.spent} /></p></div>
            <div className="rounded-xl bg-white/10 p-4"><p className="text-xs text-slate-300">{t("c.remaining")}</p><p className="text-xl font-semibold text-brand"><Money n={tot.remaining} /></p></div>
          </div>
        </section>
      )}

      <Alerts campaigns={all} />

      <SpendChart account={account} currency={currency} />

      <section className="space-y-3">
        <div className="flex items-center justify-between"><h2 className="font-semibold">{t("dash.top")}</h2><Link href="/campaigns" className="text-sm font-medium text-azure">{t("dash.all")}</Link></div>
        {loading && !d ? <CardsSkeleton /> : <CampaignCards rows={top} onChanged={reload} />}
        <p className="text-xs text-slate-500">{t("dash.note")}</p>
      </section>
    </>
  );
}
