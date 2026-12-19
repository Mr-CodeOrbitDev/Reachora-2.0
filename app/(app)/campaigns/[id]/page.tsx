"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccount } from "@/components/Shell";
import { useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import { DailyBars } from "@/components/SpendChart";
import Money from "@/components/Money";
import { CardsSkeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead, StatusChip, Stat } from "@/components/ui";

export default function CampaignDetail() {
  const params = useParams() as any;
  const id = String(params?.id || "");
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const ov = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const st = useApi(id ? `/api/meta/campaign?id=${id}` : null);
  const row = ((ov.data?.campaigns || []) as any[]).find((c: any) => c.id === id);
  const tt = st.data?.totals;
  const daily = ((st.data?.daily || []) as any[]).map((r: any) => ({ date: String(r.date_start), value: Number(r.spend) }));
  const ads: any[] = st.data?.ads || [];
  const stats: [string, React.ReactNode][] = tt ? [
    [t("d.reach"), tt.reach.toLocaleString()], [t("d.impr"), tt.impressions.toLocaleString()], [t("d.clicks"), tt.clicks.toLocaleString()],
    [t("d.ctr"), `${tt.ctr.toFixed(2)}%`], [t("d.cpc"), <Money key="cpc" n={tt.cpc} bdt={false} />], [t("d.msgs"), tt.messages.toLocaleString()],
    [t("d.cpm"), tt.messages > 0 ? <Money key="cpm" n={tt.spend / tt.messages} bdt={false} /> : "—"],
  ] : [];

  return (
    <>
      <PageHead title={t("d.title")} back={<Link href="/campaigns" className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("d.back")}</Link>} />
      {(ov.error || st.error) && <p className={errc}>{ov.error || st.error}</p>}
      {row ? <CampaignCards rows={[row]} detail={false} onChanged={() => { ov.reload(); st.reload(); }} /> : (ov.loading ? <CardsSkeleton n={1} /> : null)}
      <section className="stagger grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map(([k, v]) => <Stat key={k} label={k} value={v} />)}
      </section>
      <section className="card p-5">
        <h2 className="mb-3 text-base font-bold">{t("d.daily")}</h2>
        {daily.length === 0 ? <p className="py-6 text-center text-sm text-ink-mute">{t("d.nospend")}</p> : <DailyBars rows={daily} currency={currency} />}
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="text-base font-bold">{t("d.ads")}</h2>
        {ads.length === 0 && <Empty icon="campaigns" text={t("d.noads")} />}
        {ads.map((a: any) => (
          <div key={a.id} className="rounded-ctl border border-line p-3.5">
            <div className="flex items-start justify-between gap-3"><p className="min-w-0 break-words text-sm font-semibold">{a.name}</p><StatusChip status={a.effective_status} /></div>
            {Object.values(a.ad_review_feedback?.global || {}).map((v: any, i) => <p key={i} className="mt-2 text-sm text-ink-soft">{String(v)}</p>)}
          </div>
        ))}
      </section>
    </>
  );
}
