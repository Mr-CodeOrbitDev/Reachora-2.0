import { NextRequest, NextResponse } from "next/server";
import { identify, readAccounts, saveAccount, SESSION_SECONDS } from "@/lib/session";
export const dynamic = "force-dynamic";
// Lists the Facebook IDs signed in on this device (names only, never tokens).
export async function GET(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  let list = readAccounts(req);
  let active = req.cookies.get("meta_uid")?.value || "";
  const probe = new NextResponse(null);
  // People who signed in before multi-ID support only have a single token: add it to the list.
  if (!list.some((a) => a.id === active)) {
    const me = await identify(token);
    if (me) { active = me.id; list = saveAccount(req, probe, token, SESSION_SECONDS, me); }
  }
  const out = NextResponse.json({ active, accounts: list.map((a) => ({ id: a.id, name: a.name })) }, { headers: { "cache-control": "no-store" } });
  probe.cookies.getAll().forEach((c) => out.cookies.set(c));
  return out;
}
