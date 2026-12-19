import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?id=<campaign id> -> lifetime results, last 30 days of daily spend, and the campaign's ads.
export const GET = handler(async ({ token, q }) => {
  const id = q.get("id");
  if (!id) throw new Error("Campaign id is required");
  const [tot, daily, ads, adIns] = await Promise.all([
    graph(`/${id}/insights`, token, { params: { fields: "spend,impressions,reach,clicks,ctr,cpc,actions", date_preset: "maximum" } }),
    graph(`/${id}/insights`, token, { params: { fields: "spend", time_increment: "1", date_preset: "last_30d", limit: "60" } }),
    graph(`/${id}/ads`, token, { params: { fields: "id,name,effective_status,ad_review_feedback", limit: "50" } }),
    graph(`/${id}/insights`, token, { params: { fields: "ad_id,spend,clicks,cpc,ctr,impressions,actions", level: "ad", date_preset: "maximum", limit: "50" } }).catch(() => ({ data: [] })),
  ]);
  // Result per ad: messages if the ad got any, otherwise clicks. The cheapest result is the winner.
  const adStats: Record<string, { spend: number; clicks: number; ctr: number; results: number; cost: number | null; kind: "messages" | "clicks" }> = {};
  ((adIns.data || []) as any[]).forEach((r) => {
    const msgs = ((r.actions || []) as any[]).filter((a) => String(a.action_type).includes("messaging_conversation_started")).reduce((s, a) => s + Number(a.value || 0), 0);
    const spend = Number(r.spend || 0), clicks = Number(r.clicks || 0), results = msgs > 0 ? msgs : clicks;
    adStats[r.ad_id] = { spend, clicks, ctr: Number(r.ctr || 0), results, cost: results > 0 && spend > 0 ? spend / results : null, kind: msgs > 0 ? "messages" : "clicks" };
  });
  const t = tot.data?.[0] || {};
  const messages = ((t.actions || []) as any[]).filter((a) => String(a.action_type).includes("messaging_conversation_started")).reduce((s, a) => s + Number(a.value || 0), 0);
  return {
    totals: { spend: Number(t.spend || 0), impressions: Number(t.impressions || 0), reach: Number(t.reach || 0), clicks: Number(t.clicks || 0), ctr: Number(t.ctr || 0), cpc: Number(t.cpc || 0), messages },
    daily: daily.data || [], ads: ads.data || [], adStats,
  };
});
