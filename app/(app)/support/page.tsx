"use client";
import { useAccount } from "@/components/Shell";
import { useApi, card, errc } from "@/lib/api";
const FAQ = [
  ["Why is my campaign not spending?", "New campaigns are created paused. Turn them on from Tools, then allow time for Meta to review the ad."],
  ["Why was my ad rejected?", "Meta reviews every ad against its advertising policies. The reason is shown below. Fix the ad, then request a review again."],
  ["How is my budget counted?", "The total budget is the daily budget multiplied by the number of days the campaign is scheduled for (or the lifetime budget). If no end date is set, the days since it started are counted."],
  ["How do I add money?", "Open Billing and choose Add funds. Payments are handled securely by Meta."],
];
export default function Support() {
  const { account } = useAccount();
  const { data, error } = useApi(account ? `/api/meta/ads?account=${account}` : null);
  const bad: any[] = (data?.data || []).filter((a: any) => ["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status));
  return (
    <>
      <div><h1 className="text-2xl font-bold">Support</h1><p className="text-sm text-slate-500">Answers and ad review issues.</p></div>
      {error && <p className={errc}>{error}</p>}
      <section className={card + " space-y-2"}><h2 className="font-semibold">Ads with review issues</h2>
        {bad.length === 0 && <p className="text-sm text-slate-500">No rejected ads. Everything looks fine.</p>}
        {bad.map((a) => <div key={a.id} className="rounded-lg border p-3 text-sm"><p className="font-medium">{a.name} <span className="text-xs text-red-600">{a.effective_status}</span></p>
          {Object.values(a.ad_review_feedback?.global || {}).map((v: any, i) => <p key={i} className="text-slate-600">{String(v)}</p>)}</div>)}
        <a className="text-sm font-medium text-azure" href="https://www.facebook.com/business/help" target="_blank" rel="noreferrer">Appeal or get help from Meta</a></section>
      <section className="space-y-2">{FAQ.map(([q, a]) => <details key={q} className={card}><summary className="cursor-pointer text-sm font-medium">{q}</summary><p className="mt-2 text-sm text-slate-600">{a}</p></details>)}</section>
    </>
  );
}
