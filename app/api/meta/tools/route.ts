import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token, q }) => graph(`/${q.get("account")}/adspixels`, token, { params: { fields: "id,name,code" } }));
// Rule: pause any campaign whose 7-day CPC is above maxCpc, checked daily.
export const POST = handler(async ({ token, req }) => {
  const { account, name, maxCpc } = await req.json();
  return graph(`/${account}/adrules_library`, token, { method: "POST", params: { name,
    evaluation_spec: JSON.stringify({ evaluation_type: "SCHEDULE", filters: [
      { field: "entity_type", value: "CAMPAIGN", operator: "EQUAL" }, { field: "time_preset", value: "LAST_7D", operator: "EQUAL" },
      { field: "cpc", value: Math.round(Number(maxCpc) * 100), operator: "GREATER_THAN" }] }),
    execution_spec: JSON.stringify({ execution_type: "PAUSE" }), schedule_spec: JSON.stringify({ schedule_type: "DAILY" }) } });
});
