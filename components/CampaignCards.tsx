"use client";
import Link from "next/link";
import { useState } from "react";
import { api, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import Money from "@/components/Money";
import { Empty, Icon, StatusChip } from "@/components/ui";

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
  const tone = pct >= 100 ? "bg-bad" : pct >= 80 ? "bg-amber" : "bg-gradient-to-r from-azure to-brand";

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
    <article className="card overflow-hidden">
      <div className="flex gap-3.5 p-4 pb-3">
        {r.image
          ? <img src={r.image} alt="" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-2xl border border-line object-cover" />
          : <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-canvas text-ink-mute"><Icon n="creatives" size={22} /></div>}
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 break-words text-[15px] font-bold leading-snug">{r.name}</h3>
          <p className="mt-0.5 truncate text-xs text-ink-soft">{r.pageName || t("c.noimg")}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2"><StatusChip status={r.status} /><span className="text-xs text-ink-mute">{r.objective.replace("OUTCOME_", "").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</span></div>
        </div>
      </div>

      <div className="px-4 pb-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-semibold tabular-nums">{pct.toFixed(1)}% <span className="font-medium text-ink-mute">{t("c.pct")}</span></span>
          {daysLabel && <span className="text-xs text-ink-mute">{daysLabel}</span>}
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-canvas"><div className={cx("fill-grow h-full rounded-full", tone)} style={{ width: `${pct}%` }} /></div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5">
          <div><dt className="text-xs text-ink-soft">{t("c.daily")}</dt><dd className="mt-0.5 font-bold tabular-nums">{r.dailyBudget > 0 ? <Money n={r.dailyBudget} /> : "—"}</dd></div>
          <div><dt className="text-xs text-ink-soft">{t("c.total")}</dt><dd className="mt-0.5 font-bold tabular-nums">{r.budget > 0 ? <Money n={r.budget} /> : "—"}</dd></div>
          <div><dt className="text-xs text-ink-soft">{t("c.used")}</dt><dd className="mt-0.5 font-bold tabular-nums text-[#b54708]"><Money n={r.spent} /></dd></div>
          <div><dt className="text-xs text-ink-soft">{t("c.remaining")}</dt><dd className="mt-0.5 font-bold tabular-nums text-azure">{r.budget > 0 ? <Money n={r.remaining} /> : "—"}</dd></div>
        </dl>
      </div>

      <div className="space-y-3 border-t border-line bg-canvas/50 p-3">
        <div className="flex flex-wrap gap-2">
          {canToggle && <button className={cx("btn btn-sm", active ? "btn-ghost" : "btn-primary")} disabled={busy} onClick={() => run({ action: "status", value: active ? "PAUSED" : "ACTIVE" })}><Icon n={active ? "pause" : "play"} size={16} />{active ? t("c.pause") : t("c.resume")}</button>}
          <button className={cx("btn btn-sm btn-ghost", panel === "budget" && "!border-azure !text-azure")} disabled={busy} onClick={() => open("budget")}><Icon n="edit" size={16} />{t("c.editbudget")}</button>
          <button className={cx("btn btn-sm btn-ghost", panel === "extend" && "!border-azure !text-azure")} disabled={busy} onClick={() => open("extend")}><Icon n="clock" size={16} />{t("c.extend")}</button>
          {detail && <Link href={`/campaigns/${r.id}`} className="btn btn-sm btn-ghost ml-auto text-azure">{t("c.details")}<Icon n="chevron-right" size={16} /></Link>}
        </div>
        {panel && (
          <div className="animate-rise space-y-3 rounded-ctl border border-line bg-white p-3.5">
            <label className="block">
              <span className="label">{panel === "budget" ? (r.budgetType === "lifetime" ? t("c.newtotal") : t("c.newdaily")) : (r.days ? t("c.adddays") : t("c.setdays"))}</span>
              <input type="number" min="1" inputMode="decimal" className="field" value={val} onChange={(e) => setVal(e.target.value)} />
            </label>
            <div className="flex gap-2">
              <button className="btn btn-primary btn-sm flex-1" disabled={busy || !(Number(val) > 0)} onClick={() => run({ action: panel, value: Number(val) })}>{busy ? "..." : t("c.save")}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPanel("")}>{t("c.cancel")}</button>
            </div>
          </div>
        )}
        {err && <p className="alert-bad !py-2 text-xs">{err}</p>}
      </div>
    </article>
  );
}

export default function CampaignCards({ rows, onChanged = () => {}, detail = true }: { rows: Row[]; onChanged?: () => void; detail?: boolean }) {
  const { t } = useI18n();
  if (!rows.length) return <Empty icon="campaigns" text={t("c.empty")} action={<Link href="/boost" className="btn btn-primary btn-sm">{t("nav.boost")}</Link>} />;
  return <div className="stagger grid gap-4 md:grid-cols-2">{rows.map((r) => <Card key={r.id} r={r} onChanged={onChanged} detail={detail} />)}</div>;
}
