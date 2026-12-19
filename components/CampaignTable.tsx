import { money } from "@/lib/meta";
export type Row = { id: string; name: string; status: string; objective: string; budget: number; spent: number; remaining: number };
export default function CampaignTable({ rows, currency }: { rows: Row[]; currency: string }) {
  if (!rows.length) return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No campaigns yet. Create your first campaign to get started.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b bg-slate-50 text-slate-500"><tr>
          {["Campaign", "Status", "Budget", "Used", "Remaining"].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}
        </tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b last:border-0">
            <td className="p-3"><div className="font-medium">{r.name}</div><div className="text-xs text-slate-500">{r.objective.replace("OUTCOME_", "")}</div></td>
            <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{r.status}</span></td>
            <td className="p-3">{money(r.budget, currency)}</td><td className="p-3">{money(r.spent, currency)}</td><td className="p-3">{money(r.remaining, currency)}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}
