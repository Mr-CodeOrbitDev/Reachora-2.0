import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
export const dynamic = "force-dynamic";
// Basic login keeps the original permissions, so sign-in always works.
// ?scope=full also asks for page management permissions (posts, comments, messages) and asks again if they were declined.
// ?app=1&challenge=... is used by the Android app: sign-in runs in the phone's browser and the result is handed back to the app.
const BASIC = "ads_management,ads_read,business_management,pages_show_list,pages_read_engagement,pages_manage_ads";
const FULL = `${BASIC},pages_manage_posts,pages_manage_engagement,pages_read_user_content,pages_messaging`;
export async function GET(req: Request) {
  const here = new URL(req.url);
  const sp = here.searchParams;
  const app = sp.get("app") === "1";
  // Inside the Android app's embedded web view (user agent contains "; wv)") passkeys do not work.
  // Send it to /login, which opens Facebook's login page in the phone's browser instead. web=1 skips this.
  if (!app && sp.get("web") !== "1" && /;\s*wv\)/.test(req.headers.get("user-agent") || "")) {
    return NextResponse.redirect(new URL(`/login${here.search}`, req.url));
  }
  if (!process.env.META_APP_ID || !process.env.META_REDIRECT_URI) return NextResponse.redirect(new URL("/?error=config", req.url));
  const full = sp.get("scope") === "full";
  const challenge = app && /^[a-f0-9]{64}$/.test(sp.get("challenge") || "") ? (sp.get("challenge") as string) : "";
  const state = randomBytes(16).toString("hex");
  const v = process.env.META_API_VERSION || "v23.0";
  const url = new URL(`https://www.facebook.com/${v}/dialog/oauth`);
  url.searchParams.set("client_id", process.env.META_APP_ID);
  url.searchParams.set("redirect_uri", process.env.META_REDIRECT_URI);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", full ? FULL : BASIC);
  // add=1: signing in with one more Facebook ID. Facebook is asked to show its login screen again.
  if (sp.get("add") === "1") url.searchParams.set("auth_type", "reauthenticate");
  else if (full) url.searchParams.set("auth_type", "rerequest");
  const res = NextResponse.redirect(url.toString());
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, maxAge: 600, path: "/" };
  res.cookies.set("meta_state", state, opts);
  if (challenge) res.cookies.set("meta_app_c", challenge, opts); else res.cookies.delete("meta_app_c");
  return res;
}
