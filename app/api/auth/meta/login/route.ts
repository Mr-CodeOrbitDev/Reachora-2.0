import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
export async function GET() {
  const state = randomBytes(16).toString("hex");
  const v = process.env.META_API_VERSION || "v23.0";
  const url = new URL(`https://www.facebook.com/${v}/dialog/oauth`);
  url.searchParams.set("client_id", process.env.META_APP_ID!);
  url.searchParams.set("redirect_uri", process.env.META_REDIRECT_URI!);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", "ads_management,ads_read,business_management,pages_show_list,pages_read_engagement,pages_manage_ads");
  const res = NextResponse.redirect(url.toString());
  res.cookies.set("meta_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 600, path: "/" });
  return res;
}
