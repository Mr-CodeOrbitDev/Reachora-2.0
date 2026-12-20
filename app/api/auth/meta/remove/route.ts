import { NextRequest, NextResponse } from "next/server";
import { removeAccount } from "@/lib/session";
export const dynamic = "force-dynamic";
// Signs out only one Facebook ID (the others stay signed in).
export async function GET(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return NextResponse.redirect(new URL("/dashboard", req.url));
  const probe = new NextResponse(null);
  const r = removeAccount(req, probe, req.nextUrl.searchParams.get("id") || "");
  const res = NextResponse.redirect(new URL(r === "empty" ? "/?loggedout=1" : "/dashboard", req.url));
  probe.cookies.getAll().forEach((c) => res.cookies.set(c));
  return res;
}
