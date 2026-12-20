import { NextRequest, NextResponse } from "next/server";
import { clearSession } from "@/lib/session";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/?loggedout=1", req.url));
  clearSession(res);
  return res;
}
