import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// Meta's own automated rules. They keep running on Meta's servers, even when this app is closed.
//  GET ?account=         -> rules of the ad account
//  POST { account, name, entity, metric, operator, value, time, action, every }  -> new rule
//  POST { id, status: "ENABLED" | "DISABLED" }                                   -> switch a rule on or off
//  DELETE ?id=           -> delete a rule
const MONEY = ["cpc", "cpm", "spent"];
const OPS: Record<string, string> = { gt: "GREATER_THAN", lt: "LESS_THAN" };
const EVERY: Record<string, string> = { daily: "DAILY", hourly: "HOURLY", half: "SEMI_HOURLY" };
const ACTION: Record<string, string> = { pause: "PAUSE", resume: "UNPAUSE", notify: "NOTIFICATION" };
const TIME: Record<string, string> = { today: "TODAY", yesterday: "YESTERDAY", last_3d: "LAST_3D", last_7d: "LAST_7D", last_14d: "LAST_14D", lifetime: "LIFETIME" };

export const GET = handler(({ token, q }) => graph(`/${q.get("account")}/adrules_library`, token, { params: { fields: "id,name,status,evaluation_spec,execution_spec,schedule_spec,updated_time", limit: "50" } }));

export const POST = handler(async ({ token, req }) => {
  const b = await req.json();
  if (b.id) return graph(`/${b.id}`, token, { method: "POST", params: { status: b.status === "DISABLED" ? "DISABLED" : "ENABLED" } });
  if (!b.account || !String(b.name || "").trim()) throw new Error("Give the rule a name");
  const metric = String(b.metric || ""), v = Number(b.value);
  if (!["cpc", "cpm", "spent", "ctr", "frequency", "clicks", "impressions"].includes(metric)) throw new Error("Choose what to check");
  if (!(v >= 0) || Number.isNaN(v)) throw new Error("Enter a number to compare with");
  const filters: any[] = [
    { field: "entity_type", value: ["CAMPAIGN", "ADSET", "AD"].includes(b.entity) ? b.entity : "CAMPAIGN", operator: "EQUAL" },
    { field: "time_preset", value: TIME[b.time] || "LAST_7D", operator: "EQUAL" },
    { field: metric, value: MONEY.includes(metric) ? Math.round(v * 100) : v, operator: OPS[b.operator] || "GREATER_THAN" },
  ];
  if (metric !== "spent" && Number(b.minSpend) > 0) filters.push({ field: "spent", value: Math.round(Number(b.minSpend) * 100), operator: "GREATER_THAN" });
  return graph(`/${b.account}/adrules_library`, token, { method: "POST", params: { name: String(b.name).trim(),
    evaluation_spec: JSON.stringify({ evaluation_type: "SCHEDULE", filters }),
    execution_spec: JSON.stringify({ execution_type: ACTION[b.action] || "NOTIFICATION" }),
    schedule_spec: JSON.stringify({ schedule_type: EVERY[b.every] || "DAILY" }) } });
});

export const DELETE = handler(({ token, q }) => graph(`/${q.get("id")}`, token, { method: "DELETE" }));
