import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
import { GOALS, buildTargeting, type Goal } from "@/lib/boostSpec";
// POST the boost form -> Meta's estimate of how many people the audience reaches. Best effort: the app works without it.
export const POST = handler(async ({ token, req }) => {
  const b = await req.json();
  const g = GOALS[b.goal as Goal] || GOALS.engagement;
  const r = await graph(`/${b.account}/delivery_estimate`, token, { params: { targeting_spec: JSON.stringify(buildTargeting(b)), optimization_goal: g.goal } });
  const e = r.data?.[0] || {};
  return { daily: Number(e.estimate_dau || 0), monthlyLow: Number(e.estimate_mau_lower_bound || 0), monthlyHigh: Number(e.estimate_mau_upper_bound || 0), ready: e.estimate_ready !== false };
});
