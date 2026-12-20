import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/lib/meta";
import { fail } from "@/lib/route";
import { freshToken, markChecked, refreshStored } from "@/lib/session";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  try {
    const res = NextResponse.json(await graph("/me/adaccounts", token, { params: { fields: "id,name,account_status,currency,amount_spent,balance", limit: "50" } }));
    // Every few days, swap the token for a fresh 60-day one so people are not asked to log in again while they use the app.
    const at = Number(req.cookies.get("meta_at")?.value || 0);
    if (!at || Date.now() - at > 5 * 86400000) {
      const fresh = await freshToken(token);
      if (fresh) refreshStored(req, res, fresh); else markChecked(res);
    }
    return res;
  } catch (e: any) { return fail(e); }
}
