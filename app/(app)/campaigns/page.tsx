"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards from "@/components/CampaignCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { Icon, PageHead } from "@/components/ui";
export default function Campaigns() {
  const { account } = useAccount();
  const { t } = useI18n();
  const { data, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);
  return (
    <>
      <PageHead title={t("nav.campaigns")} sub={t("camp.sub")} />
      <div className="grid grid-cols-2 gap-3 md:flex">
        <Link href="/boost" className="btn btn-primary"><Icon n="boost" size={18} />{t("nav.boost")}</Link>
        <Link href="/campaigns/new" className="btn btn-ghost"><Icon n="plus" size={18} />{t("camp.create")}</Link>
      </div>
      {error && <p className={errc}>{error}</p>}
      {loading && !data ? <CardsSkeleton /> : <CampaignCards rows={data?.campaigns || []} onChanged={reload} />}
    </>
  );
}
