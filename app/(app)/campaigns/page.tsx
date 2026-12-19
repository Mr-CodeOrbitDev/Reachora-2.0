"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi, btn, errc } from "@/lib/api";
import CampaignTable from "@/components/CampaignTable";
export default function Campaigns() {
  const { account, currency } = useAccount();
  const { data, error, loading } = useApi(account ? `/api/meta/overview?account=${account}` : null);
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Campaigns</h1><p className="text-sm text-slate-500">All campaigns in the selected ad account.</p></div>
        <Link href="/campaigns/new" className={btn + " whitespace-nowrap"}>Create campaign</Link>
      </div>
      {error && <p className={errc}>{error}</p>}
      {loading && <p className="text-sm text-slate-500">Loading campaigns...</p>}
      <CampaignTable rows={data?.campaigns || []} currency={currency} />
    </>
  );
}
