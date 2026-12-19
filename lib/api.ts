"use client";
import { useCallback, useEffect, useState } from "react";
const friendly = (e: any) => (/failed to fetch|load failed|networkerror/i.test(e?.message || "") ? "No internet connection. Check your network and pull down to refresh." : e?.message || "Something went wrong");
export async function api(url: string, body?: unknown, form?: FormData) {
  const init: RequestInit | undefined = form ? { method: "POST", body: form } : body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined;
  let res: Response;
  try { res = await fetch(url, init); } catch (e: any) { throw new Error(friendly(e)); }
  let d: any;
  try { d = await res.json(); } catch { throw new Error("Server error. Please try again."); }
  if (d.error) throw new Error(d.error);
  return d;
}
// Shows the last saved result instantly (per tab session), then refreshes it from the server.
// Also refreshes when the person pulls down on the screen.
export function useApi(url: string | null) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const reload = useCallback(async () => {
    if (!url) return;
    let cached: any = null;
    try { const c = sessionStorage.getItem("rc:" + url); if (c) { cached = JSON.parse(c); setData(cached); } } catch {}
    setLoading(!cached);
    try {
      const d = await api(url);
      setData(d); setError("");
      try { sessionStorage.setItem("rc:" + url, JSON.stringify(d)); } catch {}
    } catch (e: any) { setError(e.message); }
    setLoading(false);
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  useEffect(() => {
    const h = () => { reload(); };
    window.addEventListener("reachora:refresh", h);
    return () => window.removeEventListener("reachora:refresh", h);
  }, [reload]);
  return { data, error, loading, reload };
}
export const inp = "field";
export const btn = "btn btn-primary";
export const card = "card p-5";
export const errc = "alert-bad";
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");
