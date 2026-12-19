import { NextRequest, NextResponse } from "next/server";
import { GRAPH } from "@/lib/meta";
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get("meta_state")?.value) return NextResponse.redirect(new URL("/?error=auth_failed", req.url));
  const t = new URL(`${GRAPH}/oauth/access_token`);
  t.searchParams.set("client_id", process.env.META_APP_ID!);
  t.searchParams.set("client_secret", process.env.META_APP_SECRET!);
  t.searchParams.set("redirect_uri", process.env.META_REDIRECT_URI!);
  t.searchParams.set("code", code);
  const short = await (await fetch(t)).json();
  if (!short.access_token) return NextResponse.redirect(new URL("/?error=token_failed", req.url));
  const l = new URL(`${GRAPH}/oauth/access_token`);
  l.searchParams.set("grant_type", "fb_exchange_token");
  l.searchParams.set("client_id", process.env.META_APP_ID!);
  l.searchParams.set("client_secret", process.env.META_APP_SECRET!);
  l.searchParams.set("fb_exchange_token", short.access_token);
  const long = await (await fetch(l)).json();
  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  res.cookies.set("meta_token", long.access_token || short.access_token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: Math.max(Number(long.expires_in) || 0, 5184000), path: "/" });
  res.cookies.delete("meta_state");
  return res;
}
