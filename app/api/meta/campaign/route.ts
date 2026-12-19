import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?id=<campaign id> -> lifetime results, last 30 days of daily spend, and the campaign's ads.
export const GET = handler(async ({ token, q }) => {
  const id = q.get("id");
  if (!id) throw new Error("Campaign id is required");
  const [tot, daily, ads] = await Promise.all([
    graph(`/${id}/insights`, token, { params: { fields: "spend,impressions,reach,clicks,ctr,cpc,actions", date_preset: "maximum" } }),
    graph(`/${id}/insights`, token, { params: { fields: "spend", time_increment: "1", date_preset: "last_30d", limit: "60" } }),
    graph(`/${id}/ads`, token, { params: { fields: "id,name,effective_status,ad_review_feedback", limit: "50" } }),
  ]);
  const t = tot.data?.[0] || {};
  const messages = ((t.actions || []) as any[]).filter((a) => String(a.action_type).includes("messaging_conversation_started")).reduce((s, a) => s + Number(a.value || 0), 0);
  return {
    totals: { spend: Number(t.spend || 0), impressions: Number(t.impressions || 0), reach: Number(t.reach || 0), clicks: Number(t.clicks || 0), ctr: Number(t.ctr || 0), cpc: Number(t.cpc || 0), messages },
    daily: daily.data || [], ads: ads.data || [],
  };
});
