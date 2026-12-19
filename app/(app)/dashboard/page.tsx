"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useRecs } from "@/lib/recs";
import { useHealth } from "@/lib/health";
import DailySummary from "@/components/DailySummary";
import CampaignCards from "@/components/CampaignCards";
import DashSlider from "@/components/DashSlider";
import Alerts from "@/components/Alerts";
import { CardsSkeleton, Skeleton } from "@/components/Skeleton";
import { Icon, PageHead } from "@/components/ui";

export default function Dashboard() {
  const { account, accounts, currency } = useAccount();
  const { t } = useI18n();
  const { data: d, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);

  const tot = d?.totals || { budget: 0, spent: 0, remaining: 0 };
  const pct = tot.budget > 0 ? Math.min(100, (tot.spent / tot.budget) * 100) : 0;
  // Archived campaigns stay out of the dashboard.
  const health = useHealth(account);
  const all: any[] = ((d?.campaigns || []) as any[]).filter((c) => c.status !== "ARCHIVED").map((c) => ({ ...c, health: health[c.id] }));
  const top = [...all].sort((a: any, b: any) => b.spent - a.spent).slice(0, 5);
  const acc = accounts.find((a) => a.id === account);
  const recs = useRecs(account, !acc || acc.account_status === undefined || acc.account_status === 1, all, t);

  return (
    <>
      <PageHead title={t("nav.dashboard")} sub={t("dash.sub")} action={<Link href="/boost" className="btn btn-primary btn-sm md:min-h-[48px] md:px-5 md:text-[15px]"><Icon n="boost" size={18} />{t("nav.boost")}</Link>} />
      {error && <p className={errc}>{error}</p>}

      {loading && !d ? <Skeleton className="h-44 rounded-xl2" /> : <DashSlider account={account} currency={currency} tot={tot} pct={pct} />}

      {recs.available.length > 0 && (
        <Link href="/recommendations" className="card flex items-center gap-3 p-3.5 transition-colors hover:bg-canvas">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber"><Icon n="bulb" size={20} /></span>
          <span className="min-w-0 flex-1"><span className="block text-sm font-bold">{t("dash.recs")}</span><span className="block text-xs text-ink-soft">{recs.available.length} {t("dash.recn")}</span></span>
          <Icon n="chevron-right" size={18} className="text-ink-mute" />
        </Link>
      )}

      <DailySummary />

      <Alerts campaigns={all} />

      <section className="space-y-4">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{t("dash.top")}</h2><Link href="/campaigns" className="flex items-center gap-1 text-sm font-semibold text-azure">{t("dash.all")}<Icon n="chevron-right" size={16} /></Link></div>
        {loading && !d ? <CardsSkeleton /> : <CampaignCards rows={top} onChanged={reload} />}
        <p className="text-xs leading-relaxed text-ink-mute">{t("dash.note")}</p>
      </section>
    </>
  );
}
