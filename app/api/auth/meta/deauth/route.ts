import { NextRequest, NextResponse } from "next/server";
import { parseSignedRequest } from "@/lib/signed";
// Meta "Deauthorize callback URL". The token only lives in the person's own cookie, so nothing needs deleting here.
export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const data = parseSignedRequest(String(fd.get("signed_request") || ""), process.env.META_APP_SECRET || "");
  if (!data) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
