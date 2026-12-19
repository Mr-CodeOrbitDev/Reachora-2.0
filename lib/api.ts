"use client";
import { useCallback, useEffect, useState } from "react";
export async function api(url: string, body?: unknown, form?: FormData) {
  const init: RequestInit | undefined = form ? { method: "POST", body: form } : body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined;
  const d = await (await fetch(url, init)).json();
  if (d.error) throw new Error(d.error);
  return d;
}
export function useApi(url: string | null) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const reload = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    try { setData(await api(url)); setError(""); } catch (e: any) { setError(e.message); }
    setLoading(false);
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload };
}
export const inp = "w-full rounded-lg border bg-white p-2.5 text-sm";
export const btn = "rounded-lg bg-azure px-4 py-2.5 text-center text-sm font-semibold text-white disabled:opacity-50";
export const card = "rounded-xl border bg-white p-4";
export const errc = "rounded-lg bg-red-50 p-3 text-sm text-red-700";
