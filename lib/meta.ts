const VERSION = process.env.META_API_VERSION || "v23.0";
export const GRAPH = `https://graph.facebook.com/${VERSION}`;
type Opts = { method?: "GET" | "POST" | "DELETE"; params?: Record<string, string> };

// Meta sometimes answers with an error page instead of JSON (outage, rate limit). Show a clear message instead of a parsing error.
async function read(res: Response): Promise<any> {
  try { return await res.json(); }
  catch { const err: any = new Error("Meta did not answer properly. Please try again in a moment."); err.code = "bad_response"; throw err; }
}
const check = (res: Response, data: any) => {
  if (!res.ok || data?.error) { const err: any = new Error(data?.error?.message || "Meta API error"); err.code = data?.error?.code; throw err; }
};

export async function graph<T = any>(path: string, token: string, { method = "GET", params = {} }: Opts = {}): Promise<T> {
  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  let url = `${GRAPH}${path}`;
  let body: URLSearchParams | undefined;
  if (method === "POST") { body = new URLSearchParams(params); headers["Content-Type"] = "application/x-www-form-urlencoded"; }
  else { const qs = new URLSearchParams(params).toString(); if (qs) url += `?${qs}`; }
  const res = await fetch(url, { method, headers, body, cache: "no-store" });
  const data = await read(res);
  check(res, data);
  return data as T;
}
// Multipart upload (photos and video chunks).
export async function graphForm<T = any>(path: string, token: string, form: FormData): Promise<T> {
  const res = await fetch(`${GRAPH}${path}`, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: form, cache: "no-store" });
  const data = await read(res);
  check(res, data);
  return data as T;
}
// A page's own access token (needed to read or change that page's posts, comments and messages).
export async function pageToken(token: string, pageId: string): Promise<string> {
  const acc = await graph("/me/accounts", token, { params: { fields: "id,access_token", limit: "100" } });
  const t = ((acc.data || []) as any[]).find((p) => p.id === pageId)?.access_token;
  if (!t) throw new Error("No access to this page. Reconnect Meta and allow this page.");
  return t as string;
}
export function money(n: number, currency = "USD") {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n || 0); } catch { return `${(n || 0).toFixed(2)} ${currency}`; }
}
