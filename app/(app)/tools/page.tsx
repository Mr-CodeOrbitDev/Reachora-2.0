"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Empty, Field, Icon, PageHead, StatusChip } from "@/components/ui";

export default function Tools() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const camps = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const pixels = useApi(account ? `/api/meta/tools?account=${account}` : null);
  const [sel, setSel] = useState<string[]>([]);
  const [rule, setRule] = useState({ name: "", maxCpc: "" });
  const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false);
  const rows: any[] = camps.data?.campaigns || [];
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  async function run(fn: () => Promise<string>) { setBusy(true); setMsg(""); setBad(false); try { setMsg(await fn()); } catch (e: any) { setMsg(e.message); setBad(true); } setBusy(false); }
  const bulk = (action: string) => run(async () => {
    if (action === "delete" && !confirm(t("t.confirm"))) return "";
    const r = await api("/api/meta/manage", { action, ids: sel }); setSel([]); camps.reload();
    return `${r.ok} ${t("t.done")}${r.failed.length ? `, ${r.failed.length} ${t("t.failed")}: ${r.failed[0]}` : ""}.`;
  });
  const ACTIONS: [string, string, string][] = [["resume", "t.on", "play"], ["pause", "t.pause", "pause"], ["duplicate", "t.dup", "copy"], ["archive", "t.arch", "archive"], ["delete", "t.del", "trash"]];
  return (
    <>
      <PageHead title={t("t.title")} sub={t("t.sub")} />
      {(msg || camps.error) && <p className={bad || camps.error ? "alert-bad" : "alert-ok"}>{msg || camps.error}</p>}

      <section className="card space-y-4 p-5">
        <div className="flex items-center justify-between"><h2 className="text-base font-bold">{t("t.bulk")}</h2>{sel.length > 0 && <span className="chip animate-fade bg-azure/10 text-azure">{sel.length} {t("t.selected")}</span>}</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {ACTIONS.map(([a, k, icon]) => <button key={a} disabled={!sel.length || busy} onClick={() => bulk(a)} className={cx("btn btn-sm btn-ghost", a === "delete" && "!border-bad/30 text-bad")}><Icon n={icon} size={16} />{t(k)}</button>)}
        </div>
        {rows.length === 0 ? <Empty icon="campaigns" text={t("t.nocamp")} /> : (
          <ul className="divide-y divide-line overflow-hidden rounded-ctl border border-line">
            {rows.map((r) => {
              const on = sel.includes(r.id);
              return (
                <li key={r.id}>
                  <label className={cx("flex min-h-[56px] cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-colors", on ? "bg-azure/5" : "hover:bg-canvas")}>
                    <input type="checkbox" checked={on} onChange={() => toggle(r.id)} className="peer sr-only" />
                    <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition-all duration-150 peer-focus-visible:ring-4 peer-focus-visible:ring-azure/20", on ? "border-azure bg-azure text-white" : "border-line bg-white")}>{on && <Icon n="check" size={14} className="check-pop" />}</span>
                    <span className="min-w-0 flex-1 break-words text-sm font-semibold">{r.name}</span>
                    <StatusChip status={r.status} />
                  </label>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card space-y-4 p-5">
        <div><h2 className="text-base font-bold">{t("t.rule")}</h2><p className="mt-1 text-sm text-ink-soft">{t("t.ruletxt")}</p></div>
        <Field label={t("t.rulename")}><input className="field" value={rule.name} onChange={(e) => setRule({ ...rule, name: e.target.value })} /></Field>
        <Field label={`${t("t.maxcpc")} (${currency})`}><input className="field" type="number" min="0" step="0.01" inputMode="decimal" value={rule.maxCpc} onChange={(e) => setRule({ ...rule, maxCpc: e.target.value })} /></Field>
        <button className="btn btn-primary w-full md:w-auto" disabled={busy || !rule.name || !rule.maxCpc} onClick={() => run(async () => { await api("/api/meta/tools", { account, ...rule }); return t("t.created"); })}>{t("t.create")}</button>
      </section>

      <section className="card space-y-3 p-5">
        <h2 className="text-base font-bold">{t("t.pixels")}</h2>
        {pixels.error && <p className="alert-bad">{pixels.error}</p>}
        {(pixels.data?.data || []).length === 0 && !pixels.error && <p className="text-sm text-ink-mute">{t("t.nopixel")}</p>}
        {(pixels.data?.data || []).map((p: any) => (
          <details key={p.id} className="group rounded-ctl border border-line p-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold"><span className="min-w-0 truncate">{p.name} <span className="font-normal text-ink-mute">({p.id})</span></span><Icon n="chevron-down" size={18} className="shrink-0 text-ink-mute transition-transform group-open:rotate-180" /></summary>
            <pre className="mt-3 overflow-x-auto rounded-xl bg-navy p-3.5 text-xs leading-relaxed text-white/85">{p.code}</pre>
          </details>
        ))}
      </section>
    </>
  );
}
