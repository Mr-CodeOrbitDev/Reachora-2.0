import { NextRequest, NextResponse } from "next/server";
import { graph } from "@/lib/meta";
import { fail } from "@/lib/route";
// GET ?account=act_123 -> campaigns as cards: post image, page name, daily budget, total budget, used, remaining + totals.
// Total budget = lifetime budget, or daily budget x the days between start and end (if no end date: days since start).
// Budget is read from the campaign, or from its ad sets when the campaign has none (e.g. boosted posts).
// Amounts from Meta are in minor units (cents).
const DAY = 864e5;
const num = (x: any) => Number(x || 0) / 100;
type Plan = { total: number; daily: number; days: number | null; ongoing: boolean; ended: boolean; kind: "daily" | "lifetime" };

function plan(e: any, now: number, fallbackStart: string): Plan | null {
  const start = new Date(e.start_time || fallbackStart).getTime();
  const endRaw = e.end_time || e.stop_time;
  const end = endRaw ? new Date(endRaw).getTime() : null;
  const days = end ? Math.max(1, Math.ceil((end - start) / DAY)) : null;
  const elapsed = Math.max(1, Math.ceil((now - start) / DAY));
  const ended = end !== null && end < now;
  if (e.lifetime_budget) { const total = num(e.lifetime_budget); return { total, daily: total / (days || elapsed), days, ongoing: !end, ended, kind: "lifetime" }; }
  if (e.daily_budget) { const daily = num(e.daily_budget); return { total: daily * (days || elapsed), daily, days, ongoing: !end, ended, kind: "daily" }; }
  return null;
}

async function pageNames(token: string, ids: string[]) {
  const map: Record<string, string> = {};
  if (!ids.length) return map;
  try { const p = await graph("/me/accounts", token, { params: { fields: "id,name", limit: "100" } }); (p.data || []).forEach((x: any) => { map[x.id] = x.name; }); } catch {}
  const missing = ids.filter((i) => !map[i]);
  if (missing.length) {
    try { const r = await graph("/", token, { params: { ids: missing.join(","), fields: "name" } }); for (const i of missing) if (r[i]?.name) map[i] = r[i].name; } catch {}
  }
  return map;
}

export async function GET(req: NextRequest) {
  const token = req.cookies.get("meta_token")?.value;
  const account = req.nextUrl.searchParams.get("account");
  if (!token) return NextResponse.json({ error: "Not connected" }, { status: 401 });
  if (!account) return NextResponse.json({ error: "Account is required" }, { status: 400 });
  const base = "id,name,status,objective,daily_budget,lifetime_budget,start_time,stop_time,created_time,insights.date_preset(maximum){spend}";
  const rich = base + ",adsets.limit(10){daily_budget,lifetime_budget,start_time,end_time,effective_status},ads.limit(5){creative.thumbnail_width(480).thumbnail_height(480){thumbnail_url,image_url,effective_object_story_id,object_story_id,object_story_spec{page_id}}}";
  try {
    // Archived campaigns are asked for too, so the app can show them under the Archived filter.
    const withArchived = JSON.stringify(["ACTIVE", "PAUSED", "ARCHIVED", "IN_PROCESS", "WITH_ISSUES"]);
    const attempts: [string, boolean][] = [[rich, true], [base, true], [base, false]];
    let data: any = null;
    for (const [fields, filtered] of attempts) {
      try { data = await graph(`/${account}/campaigns`, token, { params: filtered ? { fields, limit: "50", effective_status: withArchived } : { fields, limit: "50" } }); break; }
      catch (e: any) { if (e?.code === 190) throw e; if (fields === base && !filtered) throw e; }
    }
    const now = Date.now();
    const list: any[] = data.data || [];
    const pageIds = new Set<string>();
    const rows = list.map((c: any) => {
      const spent = Number(c.insights?.data?.[0]?.spend || 0);
      const fb = c.start_time || c.created_time;
      let p = plan(c, now, fb);
      if (!p) {
        const ps = (c.adsets?.data || []).filter((a: any) => !["DELETED", "ARCHIVED"].includes(a.effective_status)).map((a: any) => plan(a, now, fb)).filter(Boolean) as Plan[];
        if (ps.length) p = { total: ps.reduce((a, x) => a + x.total, 0), daily: ps.reduce((a, x) => a + x.daily, 0), days: ps.some((x) => x.days) ? Math.max(...ps.map((x) => x.days || 0)) : null, ongoing: ps.some((x) => x.ongoing), ended: ps.every((x) => x.ended), kind: ps.some((x) => x.kind === "lifetime") ? "lifetime" : "daily" };
      }
      let image: string | null = null; let pageId = "";
      for (const ad of c.ads?.data || []) {
        const cr = ad.creative; if (!cr) continue;
        image = image || cr.image_url || cr.thumbnail_url || null;
        pageId = pageId || cr.object_story_spec?.page_id || String(cr.effective_object_story_id || cr.object_story_id || "").split("_")[0];
      }
      if (pageId) pageIds.add(pageId);
      const budget = p?.total || 0;
      return { id: c.id as string, name: c.name as string, status: c.status as string, objective: (c.objective || "") as string, budgetType: (p?.kind || "daily") as "daily" | "lifetime",
        budget, dailyBudget: p?.daily || 0, spent, remaining: Math.max(0, budget - spent), days: p?.days || null, ongoing: p?.ongoing || false, ended: p?.ended || false, image, pageId };
    });
    const names = await pageNames(token, Array.from(pageIds));
    const campaigns = rows.map(({ pageId, ...r }) => ({ ...r, pageName: pageId ? names[pageId] || null : null }));
    // Archived campaigns are not counted in the dashboard totals.
    const sum = (k: "budget" | "spent" | "remaining") => campaigns.filter((r) => r.status !== "ARCHIVED").reduce((a, r) => a + r[k], 0);
    return NextResponse.json({ campaigns, totals: { budget: sum("budget"), spent: sum("spent"), remaining: sum("remaining") } });
  } catch (e: any) { return fail(e); }
}
