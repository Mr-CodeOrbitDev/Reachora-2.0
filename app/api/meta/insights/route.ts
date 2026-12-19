import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(async ({ token, q }) => {
  const br = q.get("breakdown") || "", daily = q.get("daily");
  // summary=1 -> one row of totals for the whole account (reach, clicks, CTR ...)
  const acct = !!(br || daily || q.get("summary"));
  const hourly = br.startsWith("hourly"); // hourly data does not allow reach
  const params: Record<string, string> = { fields: `${acct ? "" : "campaign_id,campaign_name,"}spend,impressions,clicks,${hourly ? "" : "reach,"}ctr,cpc`, date_preset: q.get("preset") || "last_30d", limit: "200", level: acct ? "account" : "campaign" };
  if (br) params.breakdowns = br;
  if (daily) params.time_increment = "1";
  return graph(`/${q.get("account")}/insights`, token, { params });
});
