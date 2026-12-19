import { graph, pageToken } from "@/lib/meta"; import { handler } from "@/lib/route";
import { GOALS, buildTargeting, welcomeJson, type Goal } from "@/lib/boostSpec";

// POST -> boosts a page post. Builds: Campaign (budget, dates, bidding) -> Ad set (audience, placements, goal) -> Creative -> Ad.
// If any step fails, the unfinished campaign is removed again.
const BID: Record<string, string> = { lowest: "LOWEST_COST_WITHOUT_CAP", cap: "COST_CAP", bidcap: "LOWEST_COST_WITH_BID_CAP" };
const SPECIAL: Record<string, string> = { credit: "CREDIT", employment: "EMPLOYMENT", housing: "HOUSING", issues: "ISSUES_ELECTIONS_POLITICS" };

async function imageHash(account: string, token: string, url: string) {
  try {
    const r = await fetch(url); if (!r.ok) return null;
    const bytes = Buffer.from(await r.arrayBuffer()).toString("base64");
    const out = await graph(`/${account}/adimages`, token, { method: "POST", params: { bytes } });
    return (Object.values(out.images || {})[0] as any)?.hash as string | null;
  } catch { return null; }
}

export const POST = handler(async ({ token, req }) => {
  const b = await req.json();
  const g = GOALS[b.goal as Goal];
  if (!g) throw new Error("Choose what you want from this boost");
  if (!b.account || !b.pageId || !b.postId) throw new Error("Choose a page and a post");
  const amount = Number(b.amount), days = Math.round(Number(b.days));
  if (!(amount > 0) || !(days > 0)) throw new Error("Enter a budget and the number of days");

  const scheduled = b.startMode === "schedule";
  const startMs = scheduled ? new Date(b.startAt).getTime() : Date.now();
  if (scheduled && !(startMs > Date.now() + 5 * 60000)) throw new Error("Pick a start time at least 5 minutes from now");
  const status = b.startMode === "paused" ? "PAUSED" : "ACTIVE";
  const targeting = buildTargeting(b);
  const bid = BID[b.bid] ? b.bid : "lowest";
  const bidAmount = Math.round(Number(b.bidAmount) * 100);
  if (bid !== "lowest" && !(bidAmount > 0)) throw new Error("Enter the bid amount");
  const special = SPECIAL[b.special] || "";
  const postText = String(b.postText || "").replace(/\s+/g, " ").trim();
  const name = String(b.campaignName || "").trim() || `Post: "${postText.slice(0, 40)}"`;

  let phone = "";
  if (b.goal === "whatsapp") {
    phone = String(b.whatsapp || "").trim();
    if (!/^\+\d{8,15}$/.test(phone)) throw new Error("Enter the WhatsApp number with country code, like +8801712345678");
  }
  if (b.goal === "website" && !/^https?:\/\//.test(String(b.url || ""))) throw new Error("Enter the website address, starting with https://");

  let step = "campaign", campaignId = "";
  try {
    const cp: Record<string, string> = { name, objective: g.objective, status, special_ad_categories: JSON.stringify(special ? [special] : []), bid_strategy: BID[bid],
      stop_time: new Date(startMs + days * 864e5).toISOString() };
    if (special) cp.special_ad_category_country = JSON.stringify([(targeting.geo_locations.countries || ["BD"])[0]]);
    if (b.budgetType === "lifetime") cp.lifetime_budget = String(Math.round(amount * 100)); else cp.daily_budget = String(Math.round(amount * 100));
    if (scheduled) cp.start_time = new Date(startMs).toISOString();
    campaignId = (await graph(`/${b.account}/campaigns`, token, { method: "POST", params: cp })).id;

    step = "ad set";
    const sp: Record<string, string> = { name, campaign_id: campaignId, billing_event: "IMPRESSIONS", optimization_goal: b.goal === "website" && b.optimize === "lpv" ? "LANDING_PAGE_VIEWS" : g.goal,
      targeting: JSON.stringify(targeting), status };
    if (g.dest) sp.destination_type = g.dest;
    if (bid !== "lowest") sp.bid_amount = String(bidAmount);
    if (scheduled) sp.start_time = new Date(startMs).toISOString();
    if (b.goal === "whatsapp") sp.promoted_object = JSON.stringify({ page_id: b.pageId, whatsapp_phone_number: phone });
    else if (b.goal !== "website" && b.goal !== "reach") sp.promoted_object = JSON.stringify({ page_id: b.pageId });
    const adsetId = (await graph(`/${b.account}/adsets`, token, { method: "POST", params: sp })).id;

    step = "ad creative";
    let creative: Record<string, string>;
    if (g.creative === "post") creative = { name, object_story_id: b.postId };
    else {
      const pt = await pageToken(token, b.pageId);
      const d = await graph(`/${b.postId}`, pt, { params: { fields: "message,full_picture,attachments{media_type,target{id}}" } });
      const att = d.attachments?.data?.[0];
      const videoId = att?.media_type === "video" ? att?.target?.id : null;
      const message = d.message || postText;
      let cta: any, link = "", welcome: string | undefined;
      if (b.goal === "messages") { cta = { type: "MESSAGE_PAGE", value: { app_destination: "MESSENGER" } }; link = "https://fb.com/messenger_doc/"; welcome = welcomeJson(b.template); }
      else if (b.goal === "whatsapp") { cta = { type: "WHATSAPP_MESSAGE", value: { app_destination: "WHATSAPP" } }; link = "https://api.whatsapp.com/send"; welcome = welcomeJson(b.template); }
      else if (b.goal === "website") { link = String(b.url); cta = { type: b.cta || "LEARN_MORE", value: { link } }; }
      else { link = `https://www.facebook.com/${b.pageId}`; cta = { type: "LIKE_PAGE", value: { page: b.pageId } }; }
      let spec: any;
      if (videoId && b.goal !== "likes") spec = { page_id: b.pageId, video_data: { video_id: videoId, message, image_url: d.full_picture, call_to_action: cta, ...(welcome ? { page_welcome_message: welcome } : {}) } };
      else {
        const hash = d.full_picture ? await imageHash(b.account, token, d.full_picture) : null;
        const ld: any = { link, message, call_to_action: cta, ...(welcome ? { page_welcome_message: welcome } : {}) };
        if (b.headline) ld.name = String(b.headline);
        if (hash) ld.image_hash = hash; else if (d.full_picture) ld.picture = d.full_picture;
        spec = { page_id: b.pageId, link_data: ld };
      }
      creative = { name, object_story_spec: JSON.stringify(spec) };
    }
    const cr = await graph(`/${b.account}/adcreatives`, token, { method: "POST", params: creative });

    step = "ad";
    const ad = await graph(`/${b.account}/ads`, token, { method: "POST", params: { name, adset_id: adsetId, creative: JSON.stringify({ creative_id: cr.id }), status } });
    return { campaignId, adsetId, adId: ad.id, status: scheduled ? "SCHEDULED" : status };
  } catch (e: any) {
    let removed = false;
    if (campaignId) { try { await graph(`/${campaignId}`, token, { method: "POST", params: { status: "DELETED" } }); removed = true; } catch {} }
    const err: any = new Error(`Failed at the ${step} step: ${e.message}${campaignId ? (removed ? " (the unfinished campaign was removed)" : ` (campaign ${campaignId} was created but is unfinished)`) : ""}`);
    err.code = e?.code;
    throw err;
  }
});
