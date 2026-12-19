"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, cx, useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import CampaignCards, { type Row } from "@/components/CampaignCards";
import { CardsSkeleton } from "@/components/Skeleton";
import { useUndo } from "@/components/Undo";
import { useHealth } from "@/lib/health";
import { KEYS, useLocal, type Notes } from "@/lib/store";
import { Empty, Icon, PageHead, Sheet } from "@/components/ui";

type Filter = "all" | "active" | "paused" | "ended" | "archived";
const FILTERS: Filter[] = ["all", "active", "paused", "ended", "archived"];
const isEnded = (r: Row) => r.status !== "ARCHIVED" && (!!r.ended || (r.budget > 0 && r.spent >= r.budget));
const match = (f: Filter, r: Row) => {
  if (f === "archived") return r.status === "ARCHIVED";
  if (r.status === "ARCHIVED") return false;
  if (f === "all") return true;
  if (f === "active") return r.status === "ACTIVE" && !isEnded(r);
  if (f === "paused") return r.status === "PAUSED";
  return isEnded(r);
};

export default function Campaigns() {
  const { account } = useAccount();
  const { t } = useI18n();
  const undo = useUndo();
  const { data, error, loading, reload } = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState("spend");
  const [bulk, setBulk] = useState<"" | "pause" | "resume">("");
  const [busy, setBusy] = useState(false);

  const health = useHealth(account);
  const [notes] = useLocal<Notes>(KEYS.notes, {});
  const rows: Row[] = useMemo(() => ((data?.campaigns || []) as Row[]).map((r) => ({ ...r, health: health[r.id] })), [data, health]);
  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f, rows.filter((r) => match(f, r)).length])) as Record<Filter, number>, [rows]);
  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = rows.filter((r) => match(filter, r) && (!term || r.name.toLowerCase().includes(term) || `${notes[r.id]?.client || ""} ${notes[r.id]?.note || ""}`.toLowerCase().includes(term)));
    return list.sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : sort === "budget" ? b.budget - a.budget : b.spent - a.spent);
  }, [rows, q, filter, sort, notes]);

  // Pause all active / resume all paused campaigns, with Undo.
  const runBulk = async () => {
    if (!bulk) return;
    const from = bulk === "pause" ? "ACTIVE" : "PAUSED";
    const ids = rows.filter((r) => r.status === from).map((r) => r.id);
    const [now, back] = bulk === "pause" ? ["pause", "resume"] : ["resume", "pause"];
    setBusy(true);
    try {
      const r = await api("/api/meta/manage", { action: now, ids });
      if (r.failed?.length) throw new Error(r.failed[0]);
      reload();
      undo(`${r.ok} ${t(bulk === "pause" ? "u.paused_n" : "u.resumed_n")}`, async () => { await api("/api/meta/manage", { action: back, ids }); reload(); });
    } catch (e: any) { undo(e.message, undefined, true); }
    setBusy(false); setBulk("");
  };

  const nActive = rows.filter((r) => r.status === "ACTIVE").length;
  const nPaused = rows.filter((r) => r.status === "PAUSED").length;

  return (
    <>
      <PageHead title={t("nav.campaigns")} sub={t("camp.sub")} />
      <div className="grid grid-cols-2 gap-3 md:flex">
        <Link href="/boost" className="btn btn-primary"><Icon n="boost" size={18} />{t("nav.boost")}</Link>
        <Link href="/campaigns/new" className="btn btn-ghost"><Icon n="plus" size={18} />{t("camp.create")}</Link>
      </div>
      {error && <p className={errc}>{error}</p>}

      <div className="grid grid-cols-[1fr_auto] gap-2.5">
        <div className="relative">
          <Icon n="search" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="field !pl-10" type="search" placeholder={t("f.search")} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="field !w-auto !pr-9" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="spend">{t("f.s.spend")}</option><option value="budget">{t("f.s.budget")}</option><option value="name">{t("f.s.name")}</option>
        </select>
      </div>

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cx("flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-semibold transition-colors", filter === f ? "border-azure bg-azure text-white" : "border-line bg-white text-ink-soft")}>
            {t("f." + f)}<span className={cx("rounded-full px-1.5 text-[11px]", filter === f ? "bg-white/25" : "bg-canvas")}>{counts[f]}</span>
          </button>
        ))}
      </div>

      {(nActive > 0 || nPaused > 0) && filter !== "archived" && (
        <div className="flex flex-wrap gap-2">
          {nActive > 0 && <button className="btn btn-sm btn-ghost" onClick={() => setBulk("pause")}><Icon n="pause" size={16} />{t("f.pauseall")}</button>}
          {nPaused > 0 && <button className="btn btn-sm btn-ghost" onClick={() => setBulk("resume")}><Icon n="play" size={16} />{t("f.resumeall")}</button>}
        </div>
      )}

      {loading && !data ? <CardsSkeleton /> : rows.length > 0 && shown.length === 0
        ? <Empty icon="search" text={t("f.none")} />
        : <CampaignCards rows={shown} onChanged={reload} />}

      <Sheet open={!!bulk} onClose={() => setBulk("")} title={bulk === "pause" ? t("f.pauseq") : t("f.resumeq")}>
        <div className="grid grid-cols-2 gap-3 px-2 pb-2 pt-1">
          <button className="btn btn-ghost" onClick={() => setBulk("")}>{t("c.cancel")}</button>
          <button className="btn btn-primary" disabled={busy} onClick={runBulk}>{busy ? "..." : t("f.confirm")}</button>
        </div>
      </Sheet>
    </>
  );
}
