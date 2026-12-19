import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { parseSignedRequest } from "@/lib/signed";
// Meta "Data deletion request URL". Reachora keeps no user database, so we only confirm the request.
export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const data = parseSignedRequest(String(fd.get("signed_request") || ""), process.env.META_APP_SECRET || "");
  if (!data) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const code = `RCH-${randomBytes(6).toString("hex")}`;
  return NextResponse.json({ url: `${req.nextUrl.origin}/data-deletion?code=${code}`, confirmation_code: code });
}
