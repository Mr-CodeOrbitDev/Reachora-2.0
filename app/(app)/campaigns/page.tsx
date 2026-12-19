"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, btn, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import { CardsSkeleton } from "@/components/Skeleton";
export default function Campaigns() {
  const { account } = useAccount();
  const { t } = useI18n();
  const { data, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">{t("nav.campaigns")}</h1><p className="text-sm text-slate-500">{t("camp.sub")}</p></div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link href="/boost" className={btn + " whitespace-nowrap"}>{t("nav.boost")}</Link>
          <Link href="/campaigns/new" className="whitespace-nowrap rounded-lg border bg-white px-4 py-2.5 text-center text-sm font-semibold">{t("camp.create")}</Link>
        </div>
      </div>
      {error && <p className={errc}>{error}</p>}
      {loading && !data ? <CardsSkeleton /> : <CampaignCards rows={data?.campaigns || []} onChanged={reload} />}
    </>
  );
}
