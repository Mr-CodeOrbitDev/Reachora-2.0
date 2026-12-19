import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token, q }) => graph(`/${q.get("account")}`, token, { params: { fields: "balance,amount_spent,spend_cap,currency,account_status,funding_source_details" } }));
export const POST = handler(async ({ token, req }) => {
  const { account, spendCap } = await req.json();
  return graph(`/${account}`, token, { method: "POST", params: { spend_cap: String(Math.round(Number(spendCap) * 100)) } });
});
