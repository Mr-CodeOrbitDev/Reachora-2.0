import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// POST -> boosts an existing page post: Engagement campaign (daily budget + end date) -> ad set -> creative from the post -> ad.
export const POST = handler(async ({ token, req }) => {
  const b = await req.json();
  const daily = Number(b.dailyBudget), days = Math.round(Number(b.days));
  if (!b.account || !b.pageId || !b.postId) throw new Error("Choose a page and a post");
  if (!(daily > 0) || !(days > 0)) throw new Error("Enter a daily budget and the number of days");
  const status = b.startNow ? "ACTIVE" : "PAUSED";
  const name = `Post: "${String(b.postText || "").replace(/\s+/g, " ").trim().slice(0, 40)}"`;
  const countries = String(b.countries || "").split(",").map((s: string) => s.trim().toUpperCase()).filter(Boolean);
  if (!countries.length) throw new Error("Enter at least one country code");
  const targeting: any = { geo_locations: { countries }, age_min: Number(b.ageMin) || 18, age_max: Number(b.ageMax) || 65, targeting_automation: { advantage_audience: 0 } };
  if (b.gender === "1" || b.gender === "2") targeting.genders = [Number(b.gender)];
  let step = "campaign", campaignId = "";
  try {
    campaignId = (await graph(`/${b.account}/campaigns`, token, { method: "POST", params: { name, objective: "OUTCOME_ENGAGEMENT", status, special_ad_categories: "[]",
      daily_budget: String(Math.round(daily * 100)), bid_strategy: "LOWEST_COST_WITHOUT_CAP", stop_time: new Date(Date.now() + days * 864e5).toISOString() } })).id;
    step = "ad set";
    const adsetId = (await graph(`/${b.account}/adsets`, token, { method: "POST", params: { name, campaign_id: campaignId, billing_event: "IMPRESSIONS", optimization_goal: "POST_ENGAGEMENT",
      destination_type: "ON_POST", promoted_object: JSON.stringify({ page_id: b.pageId }), targeting: JSON.stringify(targeting), status } })).id;
    step = "ad";
    const cr = await graph(`/${b.account}/adcreatives`, token, { method: "POST", params: { name, object_story_id: b.postId } });
    await graph(`/${b.account}/ads`, token, { method: "POST", params: { name, adset_id: adsetId, creative: JSON.stringify({ creative_id: cr.id }), status } });
    return { campaignId, status };
  } catch (e: any) {
    let removed = false;
    if (campaignId) { try { await graph(`/${campaignId}`, token, { method: "POST", params: { status: "DELETED" } }); removed = true; } catch {} }
    const err: any = new Error(`Failed at the ${step} step: ${e.message}${campaignId ? (removed ? " (the unfinished campaign was removed)" : ` (campaign ${campaignId} was created but is unfinished)`) : ""}`);
    err.code = e?.code;
    throw err;
  }
});
