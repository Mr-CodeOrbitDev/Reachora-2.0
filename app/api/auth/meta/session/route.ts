import { NextRequest, NextResponse } from "next/server";
import { openHandoff, sha256hex } from "@/lib/handoff";
import { addAccount } from "@/lib/session";
export const dynamic = "force-dynamic";
// The Android app calls this with the package from the browser plus its own secret code, and receives the signed-in session.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const h = openHandoff(sp.get("blob") || "");
  const v = sp.get("v") || "";
  if (!h || h.e < Date.now() || !/^[a-f0-9]{64}$/.test(v) || sha256hex(v) !== h.c) return NextResponse.redirect(new URL("/?error=session_failed", req.url));
  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  await addAccount(req, res, h.t, h.ttl);
  return res;
}
