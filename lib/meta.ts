const VERSION = process.env.META_API_VERSION || "v23.0";
export const GRAPH = `https://graph.facebook.com/${VERSION}`;
type Opts = { method?: "GET" | "POST"; params?: Record<string, string> };
export async function graph<T = any>(path: string, token: string, { method = "GET", params = {} }: Opts = {}): Promise<T> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  let url = `${GRAPH}${path}`;
  let body: URLSearchParams | undefined;
  if (method === "GET") { const qs = new URLSearchParams(params).toString(); if (qs) url += `?${qs}`; }
  else { body = new URLSearchParams(params); headers["Content-Type"] = "application/x-www-form-urlencoded"; }
  const res = await fetch(url, { method, headers, body, cache: "no-store" });
  const data = await res.json();
  if (!res.ok || data.error) { const err: any = new Error(data?.error?.message || "Meta API error"); err.code = data?.error?.code; throw err; }
  return data as T;
}
export function money(n: number, currency = "USD") {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0); } catch { return `${(n || 0).toFixed(2)} ${currency}`; }
}
