"use client";
import { useCallback, useEffect, useState } from "react";
const friendly = (e: any) => (/failed to fetch|load failed|networkerror/i.test(e?.message || "") ? "No internet connection. Check your network and pull down to refresh." : e?.message || "Something went wrong");

async function call(url: string, body?: unknown, form?: FormData) {
  const init: RequestInit | undefined = form ? { method: "POST", body: form } : body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined;
  let res: Response;
  try { res = await fetch(url, init); } catch (e: any) { throw new Error(friendly(e)); }
  let d: any;
  try { d = await res.json(); } catch { throw new Error("Server error. Please try again."); }
  if (d.error) throw new Error(d.error);
  return d;
}
// Several screens often ask for the same data at the same moment (dashboard, alerts, pull to refresh).
// While one such read is already running, the others share its answer, which also spares Meta's rate limits.
// Any change (POST) forgets the running reads, so nothing stale is shared after it.
const running = new Map<string, Promise<any>>();
export function api(url: string, body?: unknown, form?: FormData): Promise<any> {
  if (body || form) { running.clear(); return call(url, body, form); }
  const hit = running.get(url);
  if (hit) return hit;
  const p = call(url).finally(() => { if (running.get(url) === p) running.delete(url); });
  running.set(url, p);
  return p;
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
