import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
const GOAL: Record<string, string> = { OUTCOME_TRAFFIC: "LINK_CLICKS", OUTCOME_AWARENESS: "REACH", OUTCOME_ENGAGEMENT: "POST_ENGAGEMENT" };
// Creates Campaign (with budget) -> Ad Set -> Creative -> Ad. Everything is created PAUSED.
export const POST = handler(async ({ token, req }) => {
  const { account, campaign: c, adset: s, ad: a } = await req.json();
  let step = "campaign", campaignId = "";
  try {
    campaignId = (await graph(`/${account}/campaigns`, token, { method: "POST", params: { name: c.name, objective: c.objective, status: "PAUSED",
      special_ad_categories: "[]", daily_budget: String(Math.round(Number(c.dailyBudget) * 100)), bid_strategy: "LOWEST_COST_WITHOUT_CAP" } })).id;
    step = "ad set";
    const targeting: any = { geo_locations: { countries: s.countries }, age_min: Number(s.ageMin), age_max: Number(s.ageMax), targeting_automation: { advantage_audience: 0 } };
    if (s.gender !== "all") targeting.genders = [Number(s.gender)];
    const sp: Record<string, string> = { name: s.name, campaign_id: campaignId, billing_event: "IMPRESSIONS", optimization_goal: GOAL[c.objective], targeting: JSON.stringify(targeting), status: "PAUSED" };
    if (s.startDate) sp.start_time = new Date(s.startDate).toISOString();
    const adsetId = (await graph(`/${account}/adsets`, token, { method: "POST", params: sp })).id;
    step = "ad";
    const cr = await graph(`/${account}/adcreatives`, token, { method: "POST", params: { name: a.name, object_story_spec: JSON.stringify({ page_id: a.pageId,
      link_data: { link: a.link, message: a.message, name: a.headline, image_hash: a.imageHash, call_to_action: { type: a.cta, value: { link: a.link } } } }) } });
    const ad = await graph(`/${account}/ads`, token, { method: "POST", params: { name: a.name, adset_id: adsetId, creative: JSON.stringify({ creative_id: cr.id }), status: "PAUSED" } });
    return { campaignId, adsetId, adId: ad.id };
  } catch (e: any) { throw new Error(`Failed at the ${step} step: ${e.message}${campaignId ? ` (campaign ${campaignId} was already created and is paused)` : ""}`); }
});
