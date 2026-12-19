import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?account=act_123 -> Meta's own recommendations and opportunity score, when Meta shares them with this app.
// Meta does not expose every recommendation to apps, so this never fails: if nothing comes back, available is false
// and the app shows its own tips instead.
const first = (o: any, keys: string[]) => { for (const k of keys) if (o?.[k] !== undefined && o?.[k] !== null && o?.[k] !== "") return o[k]; return undefined; };
const text = (v: any): string | undefined => (typeof v === "string" ? v : v && typeof v === "object" ? (first(v, ["text", "title", "message", "name", "value"]) as string | undefined) : v !== undefined ? String(v) : undefined);

export const GET = handler(async ({ token, q }) => {
  const account = q.get("account");
  if (!account) throw new Error("Account is required");
  let list: any[] = []; let score: number | null = null;

  const attempts: (() => Promise<any>)[] = [
    () => graph(`/${account}/recommendations`, token, { params: { limit: "50" } }),
    () => graph(`/${account}`, token, { params: { fields: "recommendations" } }),
  ];
  for (const run of attempts) {
    try {
      const r = await run();
      const rows: any[] = Array.isArray(r?.data) ? r.data : Array.isArray(r?.recommendations?.data) ? r.recommendations.data : Array.isArray(r?.recommendations) ? r.recommendations : [];
      const s = first(r, ["opportunity_score"]) ?? first(r?.recommendations, ["opportunity_score"]);
      if (s !== undefined && Number(s) >= 0) score = Number(s);
      if (rows.length) { list = rows; break; }
    } catch (e: any) { if (e?.code === 190) throw e; }
  }

  const items = list.map((x: any, i: number) => ({
    id: String(first(x, ["id", "recommendation_id", "type"]) ?? i),
    title: text(first(x, ["title", "headline", "message", "name", "type"])) || "Recommendation",
    outcome: text(first(x, ["potential_outcome", "impact", "description", "body"])),
    points: Number(first(x, ["opportunity_score_lift", "score_lift", "points", "opportunity_score_gain"]) ?? 0) || undefined,
  }));
  return { available: items.length > 0 || score !== null, score, items };
});
