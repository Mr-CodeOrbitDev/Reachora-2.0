"use client";
import Link from "next/link";
import { useState } from "react";
import { api, inp } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import Money from "@/components/Money";

export type Row = {
  id: string; name: string; status: string; objective: string; budgetType: "daily" | "lifetime";
  budget: number; dailyBudget: number; spent: number; remaining: number;
  days: number | null; ongoing: boolean; image: string | null; pageName: string | null;
};

function Card({ r, onChanged, detail }: { r: Row; onChanged: () => void; detail: boolean }) {
  const { t } = useI18n();
  const [panel, setPanel] = useState<"" | "budget" | "extend">("");
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const active = r.status === "ACTIVE";
  const canToggle = active || r.status === "PAUSED";
  const pct = r.budget > 0 ? Math.min(100, (r.spent / r.budget) * 100) : 0;
  const daysLabel = r.days ? `${r.days} ${t("c.days")}` : r.ongoing ? t("c.sofar") : "";
  const small = "rounded-lg border bg-white px-3 py-2 text-xs font-semibold disabled:opacity-50";

  const run = async (body: Record<string, unknown>) => {
    setBusy(true); setErr("");
    try { await api("/api/meta/edit", { id: r.id, ...body }); setPanel(""); setVal(""); onChanged(); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  };
  const open = (p: "budget" | "extend") => {
    setErr("");
    if (panel === p) { setPanel(""); return; }
    setPanel(p);
    const cur = r.budgetType === "lifetime" ? r.budget : r.dailyBudget;
    setVal(p === "budget" && cur > 0 ? String(Math.round(cur * 100) / 100) : "");
  };

  return (
    <article className="overflow-hidden rounded-2xl border bg-white">
      <div className="flex gap-3 p-4">
        {r.image
          ? <img src={r.image} alt="" referrerPolicy="no-referrer" className="h-20 w-20 shrink-0 rounded-xl border object-cover" />
          : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">{t("c.noimg")}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 break-words text-sm font-semibold">{r.name}</h3>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${active ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>{r.status}</span>
          </div>
          <p className="mt-1 truncate text-xs font-medium text-slate-600">{t("c.page")}: {r.pageName || "—"}</p>
          <p className="text-xs text-slate-400">{r.objective.replace("OUTCOME_", "")}</p>
        </div>
      </div>
      <div className="border-t bg-slate-50/60 px-4 py-3">
        <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-azure" style={{ width: `${pct}%` }} /></div>
        <p className="mt-1 text-xs text-slate-500">{pct.toFixed(1)}% {t("c.pct")}</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div><p className="text-xs text-slate-500">{t("c.daily")}</p><p className="font-semibold">{r.dailyBudget > 0 ? <Money n={r.dailyBudget} /> : "—"}</p></div>
          <div><p className="text-xs text-slate-500">{t("c.total")}{daysLabel ? ` (${daysLabel})` : ""}</p><p className="font-semibold">{r.budget > 0 ? <Money n={r.budget} /> : "—"}</p></div>
          <div><p className="text-xs text-slate-500">{t("c.used")}</p><p className="font-semibold text-amber"><Money n={r.spent} /></p></div>
          <div><p className="text-xs text-slate-500">{t("c.remaining")}</p><p className="font-semibold text-azure">{r.budget > 0 ? <Money n={r.remaining} /> : "—"}</p></div>
        </div>
      </div>
      <div className="space-y-3 border-t p-3">
        <div className="flex flex-wrap gap-2">
          {canToggle && <button className={small} disabled={busy} onClick={() => run({ action: "status", value: active ? "PAUSED" : "ACTIVE" })}>{active ? t("c.pause") : t("c.resume")}</button>}
          <button className={small} disabled={busy} onClick={() => open("budget")}>{t("c.editbudget")}</button>
          <button className={small} disabled={busy} onClick={() => open("extend")}>{t("c.extend")}</button>
          {detail && <Link href={`/campaigns/${r.id}`} className={small + " ml-auto text-azure"}>{t("c.details")} →</Link>}
        </div>
        {panel && (
          <div className="space-y-2 rounded-lg bg-slate-50 p-3">
            <label className="block space-y-1 text-xs font-medium text-slate-600">
              <span>{panel === "budget" ? (r.budgetType === "lifetime" ? t("c.newtotal") : t("c.newdaily")) : (r.days ? t("c.adddays") : t("c.setdays"))}</span>
              <input type="number" min="1" inputMode="decimal" className={inp} value={val} onChange={(e) => setVal(e.target.value)} />
            </label>
            <div className="flex gap-2">
              <button className="flex-1 rounded-lg bg-azure px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={busy || !(Number(val) > 0)} onClick={() => run({ action: panel, value: Number(val) })}>{busy ? "..." : t("c.save")}</button>
              <button className={small} onClick={() => setPanel("")}>{t("c.cancel")}</button>
            </div>
          </div>
        )}
        {err && <p className="rounded-lg bg-red-50 p-2 text-xs text-red-700">{err}</p>}
      </div>
    </article>
  );
}

export default function CampaignCards({ rows, onChanged = () => {}, detail = true }: { rows: Row[]; onChanged?: () => void; detail?: boolean }) {
  const { t } = useI18n();
  if (!rows.length) return <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">{t("c.empty")}</p>;
  return <div className="grid gap-4 md:grid-cols-2">{rows.map((r) => <Card key={r.id} r={r} onChanged={onChanged} detail={detail} />)}</div>;
}
