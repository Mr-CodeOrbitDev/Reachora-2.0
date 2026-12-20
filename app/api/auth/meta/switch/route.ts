import { NextRequest, NextResponse } from "next/server";
import { switchTo } from "@/lib/session";
export const dynamic = "force-dynamic";
// Switches to another Facebook ID that is already signed in.
export async function GET(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return NextResponse.redirect(new URL("/dashboard", req.url));
  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  if (!switchTo(req, res, req.nextUrl.searchParams.get("id") || "")) return NextResponse.redirect(new URL("/?error=session_failed", req.url));
  return res;
}
