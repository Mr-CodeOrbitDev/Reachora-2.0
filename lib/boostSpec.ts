// Shared by the boost and estimate routes: how each goal maps to Meta's campaign / ad set settings, who to target, and the welcome message.
export type Goal = "engagement" | "messages" | "whatsapp" | "website" | "video" | "reach" | "likes";
export const GOALS: Record<Goal, { objective: string; goal: string; dest?: string; creative: "post" | "spec" | "likes" }> = {
  engagement: { objective: "OUTCOME_ENGAGEMENT", goal: "POST_ENGAGEMENT", dest: "ON_POST", creative: "post" },
  video: { objective: "OUTCOME_ENGAGEMENT", goal: "THRUPLAY", dest: "ON_VIDEO", creative: "post" },
  reach: { objective: "OUTCOME_AWARENESS", goal: "REACH", creative: "post" },
  messages: { objective: "OUTCOME_ENGAGEMENT", goal: "CONVERSATIONS", dest: "MESSENGER", creative: "spec" },
  whatsapp: { objective: "OUTCOME_ENGAGEMENT", goal: "CONVERSATIONS", dest: "WHATSAPP", creative: "spec" },
  website: { objective: "OUTCOME_TRAFFIC", goal: "LINK_CLICKS", dest: "WEBSITE", creative: "spec" },
  likes: { objective: "OUTCOME_ENGAGEMENT", goal: "PAGE_LIKES", dest: "ON_PAGE", creative: "likes" },
};

// [key, platform, position]
export const PLACEMENTS: [string, string, string][] = [
  ["fb_feed", "facebook", "feed"], ["fb_story", "facebook", "story"], ["fb_reels", "facebook", "facebook_reels"], ["fb_video", "facebook", "video_feeds"], ["fb_market", "facebook", "marketplace"], ["fb_search", "facebook", "search"],
  ["ig_feed", "instagram", "stream"], ["ig_story", "instagram", "story"], ["ig_reels", "instagram", "reels"], ["ig_explore", "instagram", "explore"],
  ["msg_home", "messenger", "messenger_home"], ["msg_story", "messenger", "story"], ["an", "audience_network", "classic"],
];
const POS_KEY: Record<string, string> = { facebook: "facebook_positions", instagram: "instagram_positions", messenger: "messenger_positions", audience_network: "audience_network_positions" };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function buildTargeting(b: any) {
  const geo: any = {};
  const countries = ((b.countries || []) as string[]).map((c) => String(c).trim().toUpperCase()).filter(Boolean);
  if (countries.length) geo.countries = countries;
  if (b.regions?.length) geo.regions = (b.regions as any[]).map((r) => ({ key: String(r.key) }));
  if (b.cities?.length) geo.cities = (b.cities as any[]).map((c) => ({ key: String(c.key), radius: clamp(Number(c.radius) || 10, 1, 80), distance_unit: "kilometer" }));
  if (!Object.keys(geo).length) throw new Error("Choose at least one location");
  const ageMin = clamp(Number(b.ageMin) || 18, 18, 65), ageMax = clamp(Number(b.ageMax) || 65, ageMin, 65);
  const t: any = { geo_locations: geo, age_min: ageMin, age_max: ageMax, targeting_automation: { advantage_audience: b.advantage ? 1 : 0 } };
  if (b.gender === "1" || b.gender === "2") t.genders = [Number(b.gender)];
  if (b.interests?.length) t.flexible_spec = [{ interests: (b.interests as any[]).map((i) => ({ id: String(i.id), name: String(i.name) })) }];
  if (b.locales?.length) t.locales = (b.locales as any[]).map((l) => Number(l.key)).filter((n) => !Number.isNaN(n));
  if (b.audiences?.length) t.custom_audiences = (b.audiences as string[]).map((id) => ({ id }));
  if (b.excluded?.length) t.excluded_custom_audiences = (b.excluded as string[]).map((id) => ({ id }));
  if (b.devices === "mobile") t.device_platforms = ["mobile"];
  if (b.placement === "manual" && b.positions?.length) {
    const platforms = new Set<string>();
    for (const key of b.positions as string[]) {
      const p = PLACEMENTS.find((x) => x[0] === key); if (!p) continue;
      platforms.add(p[1]);
      const k = POS_KEY[p[1]]; t[k] = [...(t[k] || []), p[2]];
    }
    if (platforms.size) t.publisher_platforms = Array.from(platforms);
  }
  return t;
}

// Meta's "welcome message" for Click-to-Messenger / WhatsApp ads: a greeting plus question buttons that Meta answers by itself.
export function welcomeJson(t: { greeting?: string; items?: { q: string; a: string }[]; prefill?: string } | null | undefined): string | undefined {
  if (!t) return undefined;
  const items = (t.items || []).filter((i) => i.q?.trim() && i.a?.trim()).slice(0, 4);
  const greeting = String(t.greeting || "").trim();
  const base: any = { type: "VISUAL_EDITOR", version: 2, landing_screen_type: "welcome_message", media_type: "text", user_edit: false, surface: "visual_editor_new" };
  if (items.length) base.text_format = { customer_action_type: "ice_breakers", message: { text: greeting || "Hi! How can we help you?", ice_breakers: items.map((i) => ({ title: i.q.trim().slice(0, 80), response: i.a.trim() })), quick_replies: [] } };
  else if (greeting || t.prefill) base.text_format = { customer_action_type: "autofill_message", message: { text: greeting || "Hi!", autofill_message: { content: String(t.prefill || "") } } };
  else return undefined;
  return JSON.stringify(base);
}
