import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/lib/meta";
import { fail } from "@/lib/route";
// POST { account, name, objective, dailyBudget } -> creates a PAUSED campaign with a campaign-level daily budget
export async function POST(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  const { account, name, objective, dailyBudget } = await req.json();
  if (!account || !name || !objective) return NextResponse.json({ error: "Account, name and objective are required" }, { status: 400 });
  if (!/^[\w-]+$/.test(String(account))) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const params: Record<string, string> = { name, objective, status: "PAUSED", special_ad_categories: "[]" };
  if (Number(dailyBudget) > 0) { params.daily_budget = String(Math.round(Number(dailyBudget) * 100)); params.bid_strategy = "LOWEST_COST_WITHOUT_CAP"; }
  try { return NextResponse.json(await graph(`/${account}/campaigns`, token, { method: "POST", params })); }
  catch (e: any) { return fail(e); }
}
