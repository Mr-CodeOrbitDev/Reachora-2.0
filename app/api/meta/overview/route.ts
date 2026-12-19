import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/lib/meta";
// GET ?account=act_123 -> campaigns with budget / used / remaining + totals.
// Budget = lifetime budget, or daily budget x days since start. Amounts from Meta are in minor units (cents).
export async function GET(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  const account = req.nextUrl.searchParams.get("account");
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  if (!account) return NextResponse.json({ error: "Account is required" }, { status: 400 });
  try {
    const data = await graph(`/${account}/campaigns`, token, { params: {
      fields: "id,name,status,objective,daily_budget,lifetime_budget,start_time,created_time,insights.date_preset(maximum){spend,impressions,clicks,reach}", limit: "100" } });
    const now = Date.now();
    const rows = (data.data || []).map((c: any) => {
      const i = c.insights?.data?.[0] || {};
      const spent = Number(i.spend || 0);
      let budget = 0;
      if (c.lifetime_budget) budget = Number(c.lifetime_budget) / 100;
      else if (c.daily_budget) {
        const days = Math.max(1, Math.ceil((now - new Date(c.start_time || c.created_time).getTime()) / 864e5));
        budget = (Number(c.daily_budget) / 100) * days;
      }
      return { id: c.id, name: c.name, status: c.status, objective: c.objective, budget, spent, remaining: Math.max(0, budget - spent),
        impressions: Number(i.impressions || 0), clicks: Number(i.clicks || 0), reach: Number(i.reach || 0) };
    });
    const sum = (k: string) => rows.reduce((a: number, r: any) => a + r[k], 0);
    return NextResponse.json({ campaigns: rows, totals: { budget: sum("budget"), spent: sum("spent"), remaining: sum("remaining"),
      impressions: sum("impressions"), clicks: sum("clicks"), reach: sum("reach") } });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
