import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
const DAY = 864e5;
const post = (id: string, token: string, params: Record<string, string>) => graph(`/${id}`, token, { method: "POST", params });
// POST { id, action: "status" | "budget" | "extend", value } -> changes one campaign.
//  status: ACTIVE / PAUSED (turning on also turns on its paused ad sets and ads)
//  budget: new daily budget (or new total budget for lifetime-budget campaigns), in account currency
//  extend: days to add to the end date (or days from now when no end date is set)
export const POST = handler(async ({ token, req }) => {
  const { id, action, value } = await req.json();
  if (!id) throw new Error("Campaign id is required");
  const c = await graph(`/${id}`, token, { params: { fields: "status,daily_budget,lifetime_budget,stop_time,adsets.limit(25){id,status,daily_budget,lifetime_budget,end_time,effective_status},ads.limit(50){id,status}" } });
  const sets: any[] = (c.adsets?.data || []).filter((a: any) => !["DELETED", "ARCHIVED"].includes(a.effective_status));

  if (action === "status") {
    const st = value === "ACTIVE" ? "ACTIVE" : "PAUSED";
    await post(id, token, { status: st });
    if (st === "ACTIVE") {
      const ids = [...sets.filter((a) => a.status === "PAUSED").map((a) => a.id), ...((c.ads?.data || []) as any[]).filter((a) => a.status === "PAUSED").map((a) => a.id)];
      await Promise.all(ids.map((x: string) => post(x, token, { status: "ACTIVE" })));
    }
    return { ok: true };
  }

  if (action === "budget") {
    const v = Number(value);
    if (!(v > 0)) throw new Error("Enter a valid amount");
    const cents = Math.round(v * 100);
    if (c.daily_budget) return post(id, token, { daily_budget: String(cents) });
    if (c.lifetime_budget) return post(id, token, { lifetime_budget: String(cents) });
    const key = sets.some((a) => a.lifetime_budget) ? "lifetime_budget" : "daily_budget";
    const withB = sets.filter((a) => a[key]);
    const sum = withB.reduce((s, a) => s + Number(a[key]), 0);
    if (!sum) throw new Error("No budget was found on this campaign");
    await Promise.all(withB.map((a) => post(a.id, token, { [key]: String(Math.max(1, Math.round((Number(a[key]) * cents) / sum))) })));
    return { ok: true };
  }

  if (action === "extend") {
    const n = Math.round(Number(value));
    if (!(n > 0)) throw new Error("Enter the number of days");
    const now = Date.now();
    const next = (end?: string) => new Date((end ? Math.max(now, new Date(end).getTime()) : now) + n * DAY).toISOString();
    if (c.stop_time) return post(id, token, { stop_time: next(c.stop_time) });
    if (c.daily_budget || c.lifetime_budget) return post(id, token, { stop_time: next() });
    if (!sets.length) throw new Error("This campaign has no ad sets to extend");
    await Promise.all(sets.map((a) => post(a.id, token, { end_time: next(a.end_time) })));
    return { ok: true };
  }
  throw new Error("Unknown action");
});
