import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
// Basic login keeps the original permissions, so sign-in always works.
// ?scope=full also asks for page management permissions (posts, comments, messages) and asks again if they were declined.
const BASIC = "ads_management,ads_read,business_management,pages_show_list,pages_read_engagement,pages_manage_ads";
const FULL = `${BASIC},pages_manage_posts,pages_manage_engagement,pages_read_user_content,pages_messaging`;
export async function GET(req: Request) {
  const full = new URL(req.url).searchParams.get("scope") === "full";
  const state = randomBytes(16).toString("hex");
  const v = process.env.META_API_VERSION || "v23.0";
  const url = new URL(`https://www.facebook.com/${v}/dialog/oauth`);
  url.searchParams.set("client_id", process.env.META_APP_ID!);
  url.searchParams.set("redirect_uri", process.env.META_REDIRECT_URI!);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", full ? FULL : BASIC);
  if (full) url.searchParams.set("auth_type", "rerequest");
  const res = NextResponse.redirect(url.toString());
  res.cookies.set("meta_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}
