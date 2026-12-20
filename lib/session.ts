import type { NextRequest, NextResponse } from "next/server";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";
import { GRAPH } from "@/lib/meta";

// The Facebook access token lives in a cookie on the person's own device. Long-lived tokens last about 60 days.
export const SESSION_SECONDS = 60 * 86400;
const MAX_IDS = 5;
const opt = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, maxAge, path: "/" });

// Several Facebook IDs can be signed in at once. "meta_token" is always the token of the ACTIVE one (so every API route keeps working),
// "meta_uid" is the active Facebook id, and "meta_accts" is an encrypted list of all signed-in IDs (id, name, token, expiry).
export type Stored = { id: string; name: string; t: string; exp: number };
const key = () => createHash("sha256").update("reachora-accts:" + (process.env.META_APP_SECRET || "")).digest();
function seal(v: unknown): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(v), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}
function unseal(s: string): any {
  try {
    const b = Buffer.from(s, "base64url");
    if (b.length < 29) return null;
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"));
  } catch { return null; }
}

export function readAccounts(req: NextRequest): Stored[] {
  const raw = req.cookies.get("meta_accts")?.value;
  const v = raw ? unseal(raw) : null;
  if (!Array.isArray(v)) return [];
  return v.filter((a) => a && typeof a.id === "string" && typeof a.t === "string" && a.exp > Date.now());
}
const writeAccounts = (res: NextResponse, list: Stored[]) => res.cookies.set("meta_accts", seal(list), opt(SESSION_SECONDS));

export function setSession(res: NextResponse, token: string, maxAge = SESSION_SECONDS) {
  res.cookies.set("meta_token", token, opt(maxAge));
  res.cookies.set("meta_at", String(Date.now()), opt(maxAge));
}
// Remembers that the token was checked just now, so a failed refresh is not retried on every screen.
export function markChecked(res: NextResponse) { res.cookies.set("meta_at", String(Date.now()), opt(SESSION_SECONDS)); }
export function clearSession(res: NextResponse) {
  ["meta_token", "meta_at", "meta_uid", "meta_accts", "meta_state", "meta_app_c"].forEach((c) => res.cookies.delete(c));
}

export async function identify(token: string): Promise<{ id: string; name: string } | null> {
  try {
    const j = await (await fetch(`${GRAPH}/me?fields=id,name`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })).json();
    return j?.id ? { id: String(j.id), name: String(j.name || "") } : null;
  } catch { return null; }
}

// Adds (or updates) a Facebook ID in the list and makes it the active one.
export function saveAccount(req: NextRequest, res: NextResponse, token: string, ttl: number, me: { id: string; name: string } | null): Stored[] {
  setSession(res, token, ttl);
  if (!me) return readAccounts(req);
  const list = readAccounts(req).filter((a) => a.id !== me.id);
  list.push({ id: me.id, name: me.name, t: token, exp: Date.now() + ttl * 1000 });
  const next = list.slice(-MAX_IDS);
  writeAccounts(res, next);
  res.cookies.set("meta_uid", me.id, opt(ttl));
  return next;
}
export async function addAccount(req: NextRequest, res: NextResponse, token: string, ttl = SESSION_SECONDS) {
  return saveAccount(req, res, token, ttl, await identify(token));
}

// Makes another signed-in Facebook ID the active one. Returns false if that ID is not in the list.
export function switchTo(req: NextRequest, res: NextResponse, id: string): boolean {
  const a = readAccounts(req).find((x) => x.id === id);
  if (!a) return false;
  setSession(res, a.t, Math.max(60, Math.floor((a.exp - Date.now()) / 1000)));
  res.cookies.set("meta_uid", a.id, opt(SESSION_SECONDS));
  return true;
}
// Signs one Facebook ID out. If it was the active one, another ID becomes active; if none is left, everything is cleared.
export function removeAccount(req: NextRequest, res: NextResponse, id: string): "ok" | "empty" {
  const list = readAccounts(req).filter((a) => a.id !== id);
  const active = req.cookies.get("meta_uid")?.value;
  if (!list.length) { clearSession(res); return "empty"; }
  writeAccounts(res, list);
  if (active === id) {
    const n = list[list.length - 1];
    setSession(res, n.t, Math.max(60, Math.floor((n.exp - Date.now()) / 1000)));
    res.cookies.set("meta_uid", n.id, opt(SESSION_SECONDS));
  }
  return "ok";
}
// After a token refresh, keep the stored copy of the active ID in step.
export function refreshStored(req: NextRequest, res: NextResponse, fresh: string) {
  const uid = req.cookies.get("meta_uid")?.value;
  setSession(res, fresh);
  if (!uid) return;
  const list = readAccounts(req);
  const i = list.findIndex((a) => a.id === uid);
  if (i < 0) return;
  list[i] = { ...list[i], t: fresh, exp: Date.now() + SESSION_SECONDS * 1000 };
  writeAccounts(res, list);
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
