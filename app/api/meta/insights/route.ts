import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(async ({ token, q }) => {
  const br = q.get("breakdown") || "", daily = q.get("daily");
  const acct = !!(br || daily);
  const params: Record<string, string> = { fields: `${acct ? "" : "campaign_name,"}spend,impressions,clicks,reach,ctr,cpc`, date_preset: q.get("preset") || "last_30d", limit: "200", level: acct ? "account" : "campaign" };
  if (br) params.breakdowns = br;
  if (daily) params.time_increment = "1";
  return graph(`/${q.get("account")}/insights`, token, { params });
});
