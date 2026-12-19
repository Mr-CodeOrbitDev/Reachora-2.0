"use client";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, errc } from "@/lib/api";
export default function Creatives() {
  const { account } = useAccount();
  const { data, error, loading, reload } = useApi(account ? `/api/meta/images?account=${account}` : null);
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    setBusy(true); setMsg("");
    try { const fd = new FormData(); fd.append("file", file); fd.append("account", account); await api("/api/meta/images", undefined, fd); reload(); } catch (e: any) { setMsg(e.message); }
    setBusy(false);
  }
  const imgs: any[] = data?.data || [];
  return (
    <>
      <div><h1 className="text-2xl font-bold">Creatives</h1><p className="text-sm text-slate-500">Your image library. Use these in the campaign wizard.</p></div>
      {(error || msg) && <p className={errc}>{error || msg}</p>}
      <label className="block space-y-1 text-sm"><span className="font-medium">{busy ? "Uploading..." : "Upload image"}</span>
        <input type="file" accept="image/*" disabled={busy || !account} className={inp} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
      {loading && <p className="text-sm text-slate-500">Loading images...</p>}
      {!loading && imgs.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No images yet. Upload your first image above.</p>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{imgs.map((i) => (
        <div key={i.hash} className="overflow-hidden rounded-xl border bg-white"><img src={i.url} alt={i.name} className="aspect-square w-full object-cover" /><p className="truncate p-2 text-xs text-slate-600">{i.name}</p></div>))}</div>
    </>
  );
}
