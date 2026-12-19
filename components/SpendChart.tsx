"use client";
import { useApi, card } from "@/lib/api";
import { money } from "@/lib/meta";
export default function SpendChart({ account, currency }: { account: string; currency: string }) {
  const { data } = useApi(account ? `/api/meta/insights?account=${account}&preset=last_30d&daily=1` : null);
  const rows: any[] = data?.data || [];
  const max = Math.max(1, ...rows.map((r) => Number(r.spend)));
  return (
    <section className={card}>
      <h2 className="mb-3 font-semibold">Daily spend, last 30 days</h2>
      {rows.length === 0 ? <p className="text-sm text-slate-500">No spend in this period.</p> : (
        <div className="flex h-36 items-end gap-1">
          {rows.map((r) => <div key={r.date_start} title={`${r.date_start}: ${money(Number(r.spend), currency)}`} className="min-w-[3px] flex-1 rounded-t bg-azure" style={{ height: `${(Number(r.spend) / max) * 100}%` }} />)}
        </div>
      )}
    </section>
  );
}
