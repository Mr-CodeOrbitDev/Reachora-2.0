"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import SpendChart from "@/components/SpendChart";
import Alerts from "@/components/Alerts";
import Money from "@/components/Money";
import { CardsSkeleton, Skeleton } from "@/components/Skeleton";
import { Icon, PageHead, Ring, useCountUp } from "@/components/ui";

export default function Dashboard() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const { data: d, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);

  const tot = d?.totals || { budget: 0, spent: 0, remaining: 0 };
  const pct = tot.budget > 0 ? Math.min(100, (tot.spent / tot.budget) * 100) : 0;
  const shownPct = useCountUp(pct);
  const all: any[] = d?.campaigns || [];
  const top = [...all].sort((a: any, b: any) => b.spent - a.spent).slice(0, 5);

  return (
    <>
      <PageHead title={t("nav.dashboard")} sub={t("dash.sub")} action={<Link href="/boost" className="btn btn-primary btn-sm md:min-h-[48px] md:px-5 md:text-[15px]"><Icon n="boost" size={18} />{t("nav.boost")}</Link>} />
      {error && <p className={errc}>{error}</p>}

      {loading && !d ? <Skeleton className="h-64 rounded-xl2" /> : (
        <section className="rounded-xl2 bg-navy p-5 text-white shadow-pop md:p-7">
          <p className="text-sm font-medium text-white/65">{t("dash.total")}</p>
          <p className="mt-1 text-[34px] font-bold leading-tight tabular-nums md:text-[42px]"><Money n={tot.budget} animate /></p>
          <div className="mt-6 flex items-center gap-5 md:gap-8">
            <Ring pct={pct} size={124} stroke={12}>
              <div><p className="text-[26px] font-bold leading-none tabular-nums">{shownPct.toFixed(0)}<span className="text-base">%</span></p><p className="mt-1 text-[11px] text-white/60">{t("c.pct")}</p></div>
            </Ring>
            <dl className="grid flex-1 gap-4">
              <div className="border-l-2 border-amber pl-3"><dt className="text-xs text-white/60">{t("c.used")}</dt><dd className="text-lg font-bold tabular-nums"><Money n={tot.spent} animate /></dd></div>
              <div className="border-l-2 border-brand pl-3"><dt className="text-xs text-white/60">{t("c.remaining")}</dt><dd className="text-lg font-bold tabular-nums"><Money n={tot.remaining} animate /></dd></div>
            </dl>
          </div>
        </section>
      )}

      <Alerts campaigns={all} />

      <SpendChart account={account} currency={currency} />

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t("dash.top")}</h2><Link href="/campaigns" className="flex items-center gap-1 text-sm font-semibold text-azure">{t("dash.all")}<Icon n="chevron-right" size={16} /></Link></div>
        {loading && !d ? <CardsSkeleton /> : <CampaignCards rows={top} onChanged={reload} />}
        <p className="text-xs leading-relaxed text-ink-mute">{t("dash.note")}</p>
      </section>
    </>
  );
}
