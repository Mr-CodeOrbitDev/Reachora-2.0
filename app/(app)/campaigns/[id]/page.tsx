"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAccount } from "@/components/Shell";
import { useApi, card, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import Money from "@/components/Money";
import { CardsSkeleton } from "@/components/Skeleton";

export default function CampaignDetail() {
  const params = useParams() as any;
  const id = String(params?.id || "");
  const { account } = useAccount();
  const { t } = useI18n();
  const ov = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const st = useApi(id ? `/api/meta/campaign?id=${id}` : null);
  const row = ((ov.data?.campaigns || []) as any[]).find((c: any) => c.id === id);
  const tt = st.data?.totals;
  const daily: any[] = st.data?.daily || [];
  const max = Math.max(1, ...daily.map((r: any) => Number(r.spend)));
  const ads: any[] = st.data?.ads || [];
  const stats: [string, React.ReactNode][] = tt ? [
    [t("d.reach"), tt.reach.toLocaleString()], [t("d.impr"), tt.impressions.toLocaleString()], [t("d.clicks"), tt.clicks.toLocaleString()],
    [t("d.ctr"), `${tt.ctr.toFixed(2)}%`], [t("d.cpc"), <Money key="cpc" n={tt.cpc} bdt={false} />], [t("d.msgs"), tt.messages.toLocaleString()],
  ] : [];

  return (
    <>
      <div><Link href="/campaigns" className="text-sm font-medium text-azure">← {t("d.back")}</Link><h1 className="mt-1 text-2xl font-bold">{t("d.title")}</h1></div>
      {(ov.error || st.error) && <p className={errc}>{ov.error || st.error}</p>}
      {row ? <CampaignCards rows={[row]} detail={false} onChanged={() => { ov.reload(); st.reload(); }} /> : (ov.loading ? <CardsSkeleton n={1} /> : null)}
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map(([k, v]) => <div key={k} className="rounded-xl border bg-white p-4"><p className="text-xs text-slate-500">{k}</p><p className="mt-1 text-lg font-semibold">{v}</p></div>)}
      </section>
      <section className={card}>
        <h2 className="mb-3 font-semibold">{t("d.daily")}</h2>
        {daily.length === 0 ? <p className="text-sm text-slate-500">{t("d.nospend")}</p> : (
          <div className="flex h-36 items-end gap-1">
            {daily.map((r: any) => <div key={r.date_start} title={`${r.date_start}: ${Number(r.spend).toFixed(2)}`} className="min-w-[3px] flex-1 rounded-t bg-azure" style={{ height: `${(Number(r.spend) / max) * 100}%` }} />)}
          </div>
        )}
      </section>
      <section className={card + " space-y-2"}>
        <h2 className="font-semibold">{t("d.ads")}</h2>
        {ads.length === 0 && <p className="text-sm text-slate-500">{t("d.noads")}</p>}
        {ads.map((a: any) => (
          <div key={a.id} className="rounded-lg border p-3 text-sm">
            <p className="font-medium">{a.name} <span className={`text-xs ${["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status) ? "text-red-600" : "text-slate-500"}`}>{a.effective_status}</span></p>
            {Object.values(a.ad_review_feedback?.global || {}).map((v: any, i) => <p key={i} className="text-slate-600">{String(v)}</p>)}
          </div>
        ))}
      </section>
    </>
  );
}
