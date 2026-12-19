import { money } from "@/lib/meta";
export type Row = {
  id: string; name: string; status: string; objective: string;
  budget: number; dailyBudget: number; spent: number; remaining: number;
  days: number | null; ongoing: boolean; image: string | null; pageName: string | null;
};
export default function CampaignCards({ rows, currency }: { rows: Row[]; currency: string }) {
  if (!rows.length) return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No campaigns yet. Create your first campaign to get started.</p>;
  const m = (n: number) => (n > 0 ? money(n, currency) : "—");
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {rows.map((r) => {
        const pct = r.budget > 0 ? Math.min(100, (r.spent / r.budget) * 100) : 0;
        const active = r.status === "ACTIVE";
        const daysLabel = r.days ? `${r.days} days` : r.ongoing ? "so far" : "";
        return (
          <article key={r.id} className="overflow-hidden rounded-2xl border bg-white">
            <div className="flex gap-3 p-4">
              {r.image
                ? <img src={r.image} alt="" referrerPolicy="no-referrer" className="h-20 w-20 shrink-0 rounded-xl border object-cover" />
                : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">No image</div>}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 break-words text-sm font-semibold">{r.name}</h3>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{r.status}</span>
                </div>
                <p className="mt-1 truncate text-xs font-medium text-slate-600">Page: {r.pageName || "—"}</p>
                <p className="text-xs text-slate-400">{r.objective.replace("OUTCOME_", "")}</p>
              </div>
            </div>
            <div className="border-t bg-slate-50/60 px-4 py-3">
              <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-azure" style={{ width: `${pct}%` }} /></div>
              <p className="mt-1 text-xs text-slate-500">{pct.toFixed(1)}% used</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div><p className="text-xs text-slate-500">Daily budget</p><p className="font-semibold">{m(r.dailyBudget)}</p></div>
                <div><p className="text-xs text-slate-500">Total budget{daysLabel ? ` (${daysLabel})` : ""}</p><p className="font-semibold">{m(r.budget)}</p></div>
                <div><p className="text-xs text-slate-500">Used</p><p className="font-semibold text-amber">{money(r.spent, currency)}</p></div>
                <div><p className="text-xs text-slate-500">Remaining</p><p className="font-semibold text-azure">{m(r.remaining)}</p></div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
