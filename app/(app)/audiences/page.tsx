"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, btn, card, errc } from "@/lib/api";
export default function Audiences() {
  const { account } = useAccount();
  const { data, error, reload } = useApi(account ? `/api/meta/audiences?account=${account}` : null);
  const list: any[] = data?.data || [];
  const [c, setC] = useState({ name: "", emails: "" });
  const [l, setL] = useState({ name: "", source: "", country: "US", size: "1" });
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function run(body: any, ok: string) {
    setBusy(true); setMsg("");
    try { await api("/api/meta/audiences", { account, ...body }); setMsg(ok); reload(); } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }
  return (
    <>
      <div><h1 className="text-2xl font-bold">Audiences</h1><p className="text-sm text-slate-500">Saved, custom and lookalike audiences.</p></div>
      {(error || msg) && <p className={errc}>{error || msg}</p>}
      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[480px] text-left text-sm"><thead className="border-b bg-slate-50 text-slate-500"><tr><th className="p-3">Name</th><th className="p-3">Type</th><th className="p-3">Size</th></tr></thead>
          <tbody>{list.length === 0 && <tr><td colSpan={3} className="p-4 text-center text-slate-500">No audiences yet. Create one below.</td></tr>}
            {list.map((a) => <tr key={a.id} className="border-b last:border-0"><td className="p-3 font-medium">{a.name}</td><td className="p-3">{a.subtype}</td><td className="p-3">{a.approximate_count_lower_bound?.toLocaleString() ?? "-"} to {a.approximate_count_upper_bound?.toLocaleString() ?? "-"}</td></tr>)}</tbody></table>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={card + " space-y-3"}>
          <h2 className="font-semibold">Customer list audience</h2>
          <input className={inp} placeholder="Audience name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
          <textarea className={inp} rows={4} placeholder="Paste emails, or upload a CSV below" value={c.emails} onChange={(e) => setC({ ...c, emails: e.target.value })} />
          <input type="file" accept=".csv,.txt" className={inp} onChange={async (e) => e.target.files?.[0] && setC({ ...c, emails: await e.target.files[0].text() })} />
          <button className={btn + " w-full"} disabled={busy || !c.name || !account} onClick={() => run({ kind: "custom", ...c }, "Audience created. Emails are hashed before they are sent to Meta.")}>Create audience</button>
        </section>
        <section className={card + " space-y-3"}>
          <h2 className="font-semibold">Lookalike audience</h2>
          <input className={inp} placeholder="Audience name" value={l.name} onChange={(e) => setL({ ...l, name: e.target.value })} />
          <select className={inp} value={l.source} onChange={(e) => setL({ ...l, source: e.target.value })}><option value="">Source audience</option>{list.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <div className="grid grid-cols-2 gap-3">
            <input className={inp} placeholder="Country code" value={l.country} onChange={(e) => setL({ ...l, country: e.target.value })} />
            <select className={inp} value={l.size} onChange={(e) => setL({ ...l, size: e.target.value })}>{[1, 2, 3, 5, 10].map((n) => <option key={n} value={n}>{n}%</option>)}</select>
          </div>
          <button className={btn + " w-full"} disabled={busy || !l.name || !l.source} onClick={() => run({ kind: "lookalike", ...l }, "Lookalike audience created.")}>Create lookalike</button>
        </section>
      </div>
    </>
  );
}
