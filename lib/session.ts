import type { NextResponse } from "next/server";
import { GRAPH } from "@/lib/meta";

// The Facebook access token lives in a cookie on the person's own device. Long-lived tokens last about 60 days.
export const SESSION_SECONDS = 60 * 86400;
const opt = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, maxAge, path: "/" });

export function setSession(res: NextResponse, token: string, maxAge = SESSION_SECONDS) {
  res.cookies.set("meta_token", token, opt(maxAge));
  res.cookies.set("meta_at", String(Date.now()), opt(maxAge));
}
// Remembers that the token was checked just now, so a failed refresh is not retried on every screen.
export function markChecked(res: NextResponse) { res.cookies.set("meta_at", String(Date.now()), opt(SESSION_SECONDS)); }
export function clearSession(res: NextResponse) {
  res.cookies.delete("meta_token");
  res.cookies.delete("meta_at");
  res.cookies.delete("meta_state");
  res.cookies.delete("meta_app_c");
}

// Trades the token for a fresh 60-day one. Done every few days while the app is in use, so people stay signed in.
export async function freshToken(token: string): Promise<string | null> {
  try {
    const u = new URL(`${GRAPH}/oauth/access_token`);
    u.searchParams.set("grant_type", "fb_exchange_token");
    u.searchParams.set("client_id", process.env.META_APP_ID || "");
    u.searchParams.set("client_secret", process.env.META_APP_SECRET || "");
    u.searchParams.set("fb_exchange_token", token);
    const j = await (await fetch(u, { cache: "no-store" })).json();
    return typeof j.access_token === "string" ? j.access_token : null;
  } catch { return null; }
}
