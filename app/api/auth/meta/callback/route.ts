import { NextRequest, NextResponse } from "next/server";
import { GRAPH } from "@/lib/meta";
import { SESSION_SECONDS, addAccount } from "@/lib/session";
import { sealHandoff } from "@/lib/handoff";
export const dynamic = "force-dynamic";

const back = (req: NextRequest, why: string) => NextResponse.redirect(new URL(`/?error=${why}`, req.url));

// Page shown in the phone's browser after login inside the Android app: it opens the app again (reachora://auth).
function returnToApp(blob: string) {
  const link = `reachora://auth?blob=${blob}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reachora</title></head>`
    + `<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1440;color:#fff;font-family:system-ui,sans-serif;text-align:center;padding:24px">`
    + `<div><img src="/logo.png" width="88" height="88" alt="Reachora" style="border-radius:22px"><p style="margin:22px 0 18px;font-size:17px">Returning to Reachora...</p>`
    + `<a href="${link}" style="display:inline-block;background:#1d8ef5;color:#fff;text-decoration:none;font-weight:700;padding:14px 30px;border-radius:14px">Open Reachora</a></div>`
    + `<script>setTimeout(function(){location.replace("${link}")},150)</script></body></html>`;
  const res = new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
  res.cookies.delete("meta_state");
  res.cookies.delete("meta_app_c");
  return res;
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  if (!code || !state || state !== req.cookies.get("meta_state")?.value) return back(req, "auth_failed");
  const id = process.env.META_APP_ID, secret = process.env.META_APP_SECRET, redirect = process.env.META_REDIRECT_URI;
  if (!id || !secret || !redirect) return back(req, "config");

  let token = "";
  let ttl = SESSION_SECONDS;
  try {
    const t = new URL(`${GRAPH}/oauth/access_token`);
    t.searchParams.set("client_id", id);
    t.searchParams.set("client_secret", secret);
    t.searchParams.set("redirect_uri", redirect);
    t.searchParams.set("code", code);
    const short = await (await fetch(t, { cache: "no-store" })).json();
    if (!short.access_token) return back(req, "token_failed");
    token = short.access_token;
    try {
      const l = new URL(`${GRAPH}/oauth/access_token`);
      l.searchParams.set("grant_type", "fb_exchange_token");
      l.searchParams.set("client_id", id);
      l.searchParams.set("client_secret", secret);
      l.searchParams.set("fb_exchange_token", short.access_token);
      const long = await (await fetch(l, { cache: "no-store" })).json();
      if (long.access_token) { token = long.access_token; ttl = Math.max(Number(long.expires_in) || 0, SESSION_SECONDS); }
    } catch {}
  } catch { return back(req, "token_failed"); }

  // Login started from the Android app: hand the session back to the app.
  const challenge = req.cookies.get("meta_app_c")?.value || "";
  if (/^[a-f0-9]{64}$/.test(challenge)) return returnToApp(sealHandoff({ t: token, c: challenge, ttl, e: Date.now() + 120000 }));

  const res = NextResponse.redirect(new URL("/dashboard", req.url));
  await addAccount(req, res, token, ttl);
  res.cookies.delete("meta_state");
  res.cookies.delete("meta_app_c");
  return res;
}
