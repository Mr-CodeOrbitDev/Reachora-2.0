"use client";
import Link from "next/link";
import { useState } from "react";
import { api, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import Money from "@/components/Money";
import { useAccount } from "@/components/Shell";
import { useUndo } from "@/components/Undo";
import { KEYS, useLocal, type Notes } from "@/lib/store";
import type { Health } from "@/lib/health";
import { Empty, Icon, Sheet, StatusChip, statusTone } from "@/components/ui";

export type Row = {
  id: string; name: string; status: string; objective: string; budgetType: "daily" | "lifetime";
  budget: number; dailyBudget: number; spent: number; remaining: number;
  days: number | null; ongoing: boolean; ended?: boolean; image: string | null; pageName: string | null; health?: Health;
};

// Left edge color shows the state at a glance: green running, yellow paused, red problem, grey archived or ended.
const ACCENT: Record<string, string> = { ok: "!border-l-ok", bad: "!border-l-bad", warn: "!border-l-azure", pause: "!border-l-amber", idle: "!border-l-ink-mute" };

async function manage(action: string, ids: string[], status?: string) {
  const r = await api("/api/meta/manage", { action, ids, status });
  if (r.failed?.length) throw new Error(r.failed[0]);
  return r;
}

function Card({ r, onChanged, detail }: { r: Row; onChanged: () => void; detail: boolean }) {
  const { t } = useI18n();
  const undo = useUndo();
  const [panel, setPanel] = useState<"" | "budget" | "extend">("");
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { client } = useAccount();
  const [notes, setNotes] = useLocal<Notes>(KEYS.notes, {});
  const [noteSheet, setNoteSheet] = useState(false);
  const [draft, setDraft] = useState({ client: "", note: "" });
  const mine = notes[r.id];

  const archived = r.status === "ARCHIVED";
  const active = r.status === "ACTIVE";
  const canToggle = !archived && (active || r.status === "PAUSED");
  const ended = !archived && (r.ended || (r.budget > 0 && r.spent >= r.budget));
  const pct = r.budget > 0 ? Math.min(100, (r.spent / r.budget) * 100) : 0;
  const daysLabel = r.days ? `${r.days} ${t("c.days")}` : r.ongoing ? t("c.sofar") : "";
  const tone = pct >= 100 ? "bg-bad" : pct >= 80 ? "bg-amber" : "bg-gradient-to-r from-azure to-brand";
  const accent = ACCENT[ended && statusTone(r.status) === "ok" ? "idle" : statusTone(r.status)];
  const prev = r.status === "ACTIVE" ? "ACTIVE" : "PAUSED";

  // Runs one action, refreshes the list, and shows a bar (with Undo when the action can be reversed).
  const act = async (fn: () => Promise<unknown>, msg: string, back?: () => Promise<unknown>) => {
    setBusy(true); setErr("");
    try { await fn(); setPanel(""); setVal(""); setMenu(false); setConfirm(false); onChanged(); undo(msg, back ? async () => { await back(); onChanged(); } : undefined); }
    catch (e: any) { setErr(e.message); setMenu(false); setConfirm(false); }
    setBusy(false);
  };
  const edit = (body: Record<string, unknown>) => api("/api/meta/edit", { id: r.id, ...body });
  const toggle = () => act(() => edit({ action: "status", value: active ? "PAUSED" : "ACTIVE" }), active ? t("u.paused") : t("u.resumed"), () => edit({ action: "status", value: active ? "ACTIVE" : "PAUSED" }));
  const open = (p: "budget" | "extend") => {
    setErr(""); setMenu(false);
    if (panel === p) { setPanel(""); return; }
    setPanel(p);
    const cur = r.budgetType === "lifetime" ? r.budget : r.dailyBudget;
    setVal(p === "budget" && cur > 0 ? String(Math.round(cur * 100) / 100) : "");
  };

  const menuItem = "flex w-full min-h-[52px] items-center gap-3 rounded-ctl px-3 text-left text-[15px] font-semibold transition-colors hover:bg-canvas disabled:opacity-50";

  return (
    <article className={cx("card overflow-hidden !border-l-4", accent, archived && "opacity-85")}>
      <div className="flex items-start gap-3 p-3.5 pb-2.5">
        {r.image
          ? <img src={r.image} alt="" referrerPolicy="no-referrer" className="h-12 w-12 shrink-0 rounded-xl border border-line object-cover" />
          : <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-canvas text-ink-mute"><Icon n="creatives" size={20} /></div>}
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 break-words text-[15px] font-bold leading-snug">{r.name}</h3>
          <p className="truncate text-xs text-ink-soft">{r.pageName || t("c.noimg")}</p>
          {(mine?.client || mine?.note) && <p className="mt-0.5 line-clamp-2 break-words text-xs font-medium text-azure">{mine.client ? `👤 ${mine.client}` : ""}{mine.client && mine.note ? " · " : ""}{mine.note}</p>}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusChip status={r.status} />
            {ended && <span className="chip bg-canvas text-ink-soft">{t("c.ended")}</span>}
            {!ended && active && r.health && <span className={cx("chip", r.health === "good" ? "bg-ok/10 text-[#067647]" : r.health === "high" ? "bg-bad/10 text-[#b42318]" : "bg-canvas text-ink-soft")}>{t(`h.${r.health}`)}</span>}
            <span className="text-xs text-ink-mute">{r.objective.replace("OUTCOME_", "").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</span>
          </div>
        </div>
        {!client && <button type="button" aria-label={t("c.more")} onClick={() => setMenu(true)} className="-mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-canvas"><Icon n="more" size={20} /></button>}
      </div>

      <div className="px-3.5 pb-3">
        <div className="flex items-baseline justify-between">
          <span className="text-[13px] font-semibold tabular-nums">{pct.toFixed(1)}% <span className="font-medium text-ink-mute">{t("c.pct")}</span></span>
          {daysLabel && <span className="text-xs text-ink-mute">{daysLabel}</span>}
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-canvas"><div className={cx("fill-grow h-full rounded-full", tone)} style={{ width: `${pct}%` }} /></div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13px]">
          <div><dt className="text-[11px] text-ink-soft">{t("c.daily")}</dt><dd className="font-bold tabular-nums">{r.dailyBudget > 0 ? <Money n={r.dailyBudget} /> : "—"}</dd></div>
          <div><dt className="text-[11px] text-ink-soft">{t("c.total")}</dt><dd className="font-bold tabular-nums">{r.budget > 0 ? <Money n={r.budget} /> : "—"}</dd></div>
          <div><dt className="text-[11px] text-ink-soft">{t("c.used")}</dt><dd className="font-bold tabular-nums text-[#b54708]"><Money n={r.spent} /></dd></div>
          <div><dt className="text-[11px] text-ink-soft">{t("c.remaining")}</dt><dd className="font-bold tabular-nums text-azure">{r.budget > 0 ? <Money n={r.remaining} /> : "—"}</dd></div>
        </dl>
      </div>

      <div className="space-y-2.5 border-t border-line bg-canvas/50 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {client ? null : archived
            ? <button className="btn btn-sm btn-primary" disabled={busy} onClick={() => act(() => manage("restore", [r.id], "PAUSED"), t("u.restored"), () => manage("archive", [r.id]))}><Icon n="restore" size={16} />{t("c.restore")}</button>
            : <>
                {canToggle && <button className={cx("btn btn-sm", active ? "btn-ghost" : "btn-primary")} disabled={busy} onClick={toggle}><Icon n={active ? "pause" : "play"} size={16} />{active ? t("c.pause") : t("c.resume")}</button>}
                <button className={cx("btn btn-sm btn-ghost", panel === "budget" && "!border-azure !text-azure")} disabled={busy} onClick={() => open("budget")}><Icon n="edit" size={16} />{t("c.editbudget")}</button>
              </>}
          {detail && <Link href={`/campaigns/${r.id}`} className="btn btn-sm btn-ghost ml-auto text-azure">{t("c.details")}<Icon n="chevron-right" size={16} /></Link>}
        </div>
        {panel && (
          <div className="animate-rise space-y-3 rounded-ctl border border-line bg-white p-3.5">
            <label className="block">
              <span className="label">{panel === "budget" ? (r.budgetType === "lifetime" ? t("c.newtotal") : t("c.newdaily")) : (r.days ? t("c.adddays") : t("c.setdays"))}</span>
              <input type="number" min="1" inputMode="decimal" className="field" value={val} onChange={(e) => setVal(e.target.value)} />
            </label>
            <div className="flex gap-2">
              <button className="btn btn-primary btn-sm flex-1" disabled={busy || !(Number(val) > 0)} onClick={() => act(() => edit({ action: panel, value: Number(val) }), t("c.save") + " ✓")}>{busy ? "..." : t("c.save")}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setPanel("")}>{t("c.cancel")}</button>
            </div>
          </div>
        )}
        {err && <p className="alert-bad !py-2 text-xs">{err}</p>}
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} title={r.name.length > 34 ? r.name.slice(0, 34) + "…" : r.name}>
        <ul className="py-1">
          <li><button className={menuItem} onClick={() => { setDraft({ client: mine?.client || "", note: mine?.note || "" }); setMenu(false); setNoteSheet(true); }}><Icon n="note" size={20} className="text-ink-soft" />{t("c.note")}</button></li>
          <li><a className={menuItem} href={`https://business.facebook.com/adsmanager/manage/campaigns?selected_campaign_ids=${r.id}`} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}><Icon n="external" size={20} className="text-ink-soft" />{t("c.adsmanager")}</a></li>
          {!archived && <li><button className={menuItem} onClick={() => open("extend")}><Icon n="clock" size={20} className="text-ink-soft" />{t("c.extend")}</button></li>}
          <li><button className={menuItem} disabled={busy} onClick={() => act(() => manage("duplicate", [r.id]), t("u.duped"))}><Icon n="copy" size={20} className="text-ink-soft" />{t("c.dup")}</button></li>
          {!archived && <li><button className={menuItem} disabled={busy} onClick={() => act(() => manage("archive", [r.id]), t("u.archived"), () => manage("restore", [r.id], prev))}><Icon n="archive" size={20} className="text-ink-soft" />{t("c.archive")}</button></li>}
          <li><button className={cx(menuItem, "text-bad")} onClick={() => { setMenu(false); setConfirm(true); }}><Icon n="trash" size={20} />{t("c.delete")}</button></li>
        </ul>
      </Sheet>

      <Sheet open={noteSheet} onClose={() => setNoteSheet(false)} title={t("c.note")}>
        <div className="space-y-4 px-2 pb-2 pt-1">
          <label className="block"><span className="label">{t("c.noteclient")}</span><input className="field" value={draft.client} onChange={(e) => setDraft({ ...draft, client: e.target.value })} /></label>
          <label className="block"><span className="label">{t("c.notetext")}</span><textarea className="field" rows={4} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></label>
          <p className="hint">{t("c.notehint")}</p>
          <div className="grid grid-cols-2 gap-3"><button className="btn btn-ghost" onClick={() => setNoteSheet(false)}>{t("c.cancel")}</button><button className="btn btn-primary" onClick={() => { setNotes((n) => { const next = { ...n }; if (draft.client.trim() || draft.note.trim()) next[r.id] = { client: draft.client.trim(), note: draft.note.trim() }; else delete next[r.id]; return next; }); setNoteSheet(false); undo(t("c.notesaved")); }}>{t("c.save")}</button></div>
        </div>
      </Sheet>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("c.delq")}>
        <div className="space-y-4 px-2 pb-2 pt-1">
          <p className="text-sm leading-relaxed text-ink-soft">{t("c.deltxt")}</p>
          <p className="break-words rounded-ctl bg-canvas px-3.5 py-2.5 text-sm font-semibold">{r.name}</p>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn btn-ghost" onClick={() => setConfirm(false)}>{t("c.cancel")}</button>
            <button className="btn bg-bad text-white hover:bg-[#d92d20]" disabled={busy} onClick={() => act(() => manage("delete", [r.id]), t("u.deleted"))}><Icon n="trash" size={18} />{busy ? "..." : t("c.delete")}</button>
          </div>
        </div>
      </Sheet>
    </article>
  );
}

export default function CampaignCards({ rows, onChanged = () => {}, detail = true }: { rows: Row[]; onChanged?: () => void; detail?: boolean }) {
  const { t } = useI18n();
  if (!rows.length) return <Empty icon="campaigns" text={t("c.empty")} action={<Link href="/boost" className="btn btn-primary btn-sm">{t("nav.boost")}</Link>} />;
  return <div className="stagger grid gap-3.5 md:grid-cols-2">{rows.map((r) => <Card key={r.id} r={r} onChanged={onChanged} detail={detail} />)}</div>;
}
