"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Empty, Field, Icon, PageHead, Picker } from "@/components/ui";

export default function Audiences() {
  const { account } = useAccount();
  const { t } = useI18n();
  const { data, error, reload } = useApi(account ? `/api/meta/audiences?account=${account}` : null);
  const list: any[] = data?.data || [];
  const [c, setC] = useState({ name: "", emails: "" });
  const [l, setL] = useState({ name: "", source: "", country: "US", size: "1" });
  const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false); const [busy, setBusy] = useState(false);
  async function run(body: any, ok: string) {
    setBusy(true); setMsg(""); setBad(false);
    try { await api("/api/meta/audiences", { account, ...body }); setMsg(ok); reload(); } catch (e: any) { setMsg(e.message); setBad(true); }
    setBusy(false);
  }
  return (
    <>
      <PageHead title={t("au.title")} sub={t("au.sub")} />
      {error && <p className="alert-bad">{error}</p>}
      {msg && <p className={bad ? "alert-bad" : "alert-ok"}>{msg}</p>}

      {list.length === 0 ? <Empty icon="audiences" text={t("au.empty")} /> : (
        <ul className="stagger card divide-y divide-line">
          {list.map((a) => (
            <li key={a.id} className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-azure/10 text-azure"><Icon n="audiences" size={19} /></span>
              <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold">{a.name}</p><p className="text-xs tabular-nums text-ink-mute">{a.approximate_count_lower_bound?.toLocaleString() ?? "-"} – {a.approximate_count_upper_bound?.toLocaleString() ?? "-"}</p></div>
              <span className="chip bg-canvas text-ink-soft">{String(a.subtype || "").replace(/_/g, " ").toLowerCase()}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card space-y-4 p-5">
          <h2 className="text-base font-bold">{t("au.custom")}</h2>
          <Field label={t("au.audname")}><input className="field" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Field>
          <Field label={t("au.paste")}><textarea className="field" rows={4} value={c.emails} onChange={(e) => setC({ ...c, emails: e.target.value })} /></Field>
          <label className="btn btn-ghost w-full cursor-pointer"><Icon n="upload" size={18} />CSV<input type="file" accept=".csv,.txt" className="sr-only" onChange={async (e) => e.target.files?.[0] && setC({ ...c, emails: await e.target.files[0].text() })} /></label>
          <button className="btn btn-primary w-full" disabled={busy || !c.name || !account} onClick={() => run({ kind: "custom", ...c }, t("au.created"))}>{t("au.create")}</button>
        </section>
        <section className="card space-y-4 p-5">
          <h2 className="text-base font-bold">{t("au.look")}</h2>
          <Field label={t("au.audname")}><input className="field" value={l.name} onChange={(e) => setL({ ...l, name: e.target.value })} /></Field>
          <Field label={t("au.source")}><Picker value={l.source} onChange={(v) => setL({ ...l, source: v })} options={list.map((a) => ({ value: a.id, label: a.name }))} placeholder={t("au.source")} title={t("au.source")} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t("au.cc")}><input className="field" value={l.country} onChange={(e) => setL({ ...l, country: e.target.value })} autoCapitalize="characters" /></Field>
            <Field label="%"><Picker value={l.size} onChange={(v) => setL({ ...l, size: v })} options={[1, 2, 3, 5, 10].map((n) => ({ value: String(n), label: `${n}%` }))} placeholder="" title="%" /></Field>
          </div>
          <button className="btn btn-primary w-full" disabled={busy || !l.name || !l.source} onClick={() => run({ kind: "lookalike", ...l }, t("au.looked"))}>{t("au.createlook")}</button>
        </section>
      </div>
    </>
  );
}
