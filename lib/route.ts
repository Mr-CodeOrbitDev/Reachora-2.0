import { NextRequest, NextResponse } from "next/server";
type Ctx = { token: string; req: NextRequest; q: URLSearchParams };
// Meta error code 190 = the access token expired or was revoked -> ask the person to reconnect.
export const fail = (e: any) => {
  const expired = e?.code === 190;
  return NextResponse.json({ error: expired ? "Not connected: your Facebook session expired. Please reconnect." : e?.message || "Something went wrong" }, { status: expired ? 401 : 400 });
};

// Ids end up inside Meta API paths, so they must look like ids (no slashes, question marks, spaces and so on).
const QUERY_KEYS = ["account", "id", "page", "pageId", "postId", "campaignId", "adsetId", "post", "comment", "conv"];
const BODY_KEYS = ["account", "id", "page", "pageId", "postId", "campaignId", "adsetId"];
const unsafe = (v: unknown) => typeof v === "string" && v !== "" && (v === "." || v === ".." || /[\/?#&\s\\%]/.test(v));
const invalid = () => NextResponse.json({ error: "Invalid request" }, { status: 400 });

export const handler = (fn: (c: Ctx) => Promise<unknown>) => async (req: NextRequest) => {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  if (QUERY_KEYS.some((k) => unsafe(req.nextUrl.searchParams.get(k)))) return invalid();
  if (req.method !== "GET" && (req.headers.get("content-type") || "").includes("application/json")) {
    try {
      const b: any = await req.clone().json();
      const vals = [...BODY_KEYS.map((k) => b?.[k]), ...(Array.isArray(b?.ids) ? b.ids : [])];
      if (vals.some(unsafe)) return invalid();
    } catch {}
  }
  try { return NextResponse.json(await fn({ token, req, q: req.nextUrl.searchParams })); }
  catch (e: any) { return fail(e); }
};
