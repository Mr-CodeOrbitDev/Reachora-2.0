"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, btn, card, errc } from "@/lib/api";
export default function Tools() {
  const { account, currency } = useAccount();
  const camps = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const pixels = useApi(account ? `/api/meta/tools?account=${account}` : null);
  const [sel, setSel] = useState<string[]>([]);
  const [rule, setRule] = useState({ name: "", maxCpc: "" });
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const rows: any[] = camps.data?.campaigns || [];
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  async function run(fn: () => Promise<string>) { setBusy(true); setMsg(""); try { setMsg(await fn()); } catch (e: any) { setMsg(e.message); } setBusy(false); }
  const bulk = (action: string) => run(async () => {
    if (action === "delete" && !confirm(`Delete ${sel.length} campaign(s)? This cannot be undone.`)) return "";
    const r = await api("/api/meta/manage", { action, ids: sel }); setSel([]); camps.reload();
    return `${r.ok} done${r.failed.length ? `, ${r.failed.length} failed: ${r.failed[0]}` : ""}.`;
  });
  return (
    <>
      <div><h1 className="text-2xl font-bold">Tools</h1><p className="text-sm text-slate-500">Bulk actions, automatic rules and tracking.</p></div>
      {(msg || camps.error) && <p className={errc}>{msg || camps.error}</p>}
      <section className={card + " space-y-3"}>
        <h2 className="font-semibold">Bulk actions</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[["resume", "Turn on"], ["pause", "Pause"], ["duplicate", "Duplicate"], ["delete", "Delete"]].map(([a, n]) =>
          <button key={a} disabled={!sel.length || busy} onClick={() => bulk(a)} className={`rounded-lg border px-3 py-2 text-sm font-medium disabled:opacity-40 ${a === "delete" ? "text-red-600" : ""}`}>{n}</button>)}</div>
        <div className="divide-y rounded-lg border">{rows.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No campaigns yet.</p>}
          {rows.map((r) => <label key={r.id} className="flex cursor-pointer items-center gap-3 p-3 text-sm"><input type="checkbox" checked={sel.includes(r.id)} onChange={() => toggle(r.id)} /><span className="flex-1 font-medium">{r.name}</span><span className="text-xs text-slate-500">{r.status}</span></label>)}</div>
      </section>
      <section className={card + " space-y-3"}>
        <h2 className="font-semibold">Auto-pause rule</h2>
        <p className="text-sm text-slate-500">Every day, pause any campaign whose 7-day cost per click is above your limit.</p>
        <input className={inp} placeholder="Rule name" value={rule.name} onChange={(e) => setRule({ ...rule, name: e.target.value })} />
        <input className={inp} type="number" min="0" step="0.01" placeholder={`Maximum CPC (${currency})`} value={rule.maxCpc} onChange={(e) => setRule({ ...rule, maxCpc: e.target.value })} />
        <button className={btn + " w-full sm:w-auto"} disabled={busy || !rule.name || !rule.maxCpc} onClick={() => run(async () => { await api("/api/meta/tools", { account, ...rule }); return "Rule created."; })}>Create rule</button>
      </section>
      <section className={card + " space-y-2"}>
        <h2 className="font-semibold">Pixels</h2>
        {pixels.error && <p className={errc}>{pixels.error}</p>}
        {(pixels.data?.data || []).length === 0 && !pixels.error && <p className="text-sm text-slate-500">No pixel found for this ad account. Create one in Meta Events Manager.</p>}
        {(pixels.data?.data || []).map((p: any) => <details key={p.id} className="rounded-lg border p-3 text-sm"><summary className="cursor-pointer font-medium">{p.name} ({p.id})</summary><pre className="mt-2 overflow-x-auto rounded bg-slate-100 p-3 text-xs">{p.code}</pre></details>)}
      </section>
    </>
  );
}
