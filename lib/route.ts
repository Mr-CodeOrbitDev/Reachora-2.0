import { NextRequest, NextResponse } from "next/server";
type Ctx = { token: string; req: NextRequest; q: URLSearchParams };
// Meta error code 190 = the access token expired or was revoked -> ask the person to reconnect.
export const fail = (e: any) => {
  const expired = e?.code === 190;
  return NextResponse.json({ error: expired ? "Not connected: your Facebook session expired. Please reconnect." : e?.message || "Something went wrong" }, { status: expired ? 401 : 400 });
};
export const handler = (fn: (c: Ctx) => Promise<unknown>) => async (req: NextRequest) => {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  try { return NextResponse.json(await fn({ token, req, q: req.nextUrl.searchParams })); }
  catch (e: any) { return fail(e); }
};
