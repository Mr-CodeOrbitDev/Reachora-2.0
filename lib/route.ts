import { NextRequest, NextResponse } from "next/server";
type Ctx = { token: string; req: NextRequest; q: URLSearchParams };
export const handler = (fn: (c: Ctx) => Promise<unknown>) => async (req: NextRequest) => {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  try { return NextResponse.json(await fn({ token, req, q: req.nextUrl.searchParams })); }
  catch (e: any) { return NextResponse.json({ error: e.message }, { status: 400 }); }
};
