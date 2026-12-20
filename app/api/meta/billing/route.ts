import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?account= -> billing details of the ad account. Amounts from Meta are in the smallest currency unit (cents).
// More detailed field lists are tried first; if Meta refuses one, a shorter list is used, so the screen always loads.
const BASE = "balance,amount_spent,spend_cap,currency,account_status,funding_source_details";
const MID = `${BASE},name,disable_reason,min_daily_budget,timezone_name,created_time,is_prepay_account`;
const FULL = `${MID},business{id,name},adspaymentcycle{threshold_amount,multiplier}`;
export const GET = handler(async ({ token, q }) => {
  const account = q.get("account");
  if (!account) throw new Error("Account is required");
  let r: any = null; let last: any;
  for (const fields of [FULL, MID, BASE]) {
    try { r = await graph(`/${account}`, token, { params: { fields } }); break; }
    catch (e: any) { if (e?.code === 190) throw e; last = e; }
  }
  if (!r) throw last;
  const cycle = r.adspaymentcycle?.data?.[0];
  return { ...r, threshold: cycle?.threshold_amount ?? null };
});
// POST { account, spendCap } sets the account spend limit; { account, reset: true } removes it.
export const POST = handler(async ({ token, req }) => {
  const { account, spendCap, reset } = await req.json();
  if (!account) throw new Error("Account is required");
  if (reset) return graph(`/${account}`, token, { method: "POST", params: { spend_cap_action: "reset" } });
  const v = Number(spendCap);
  if (!(v > 0)) throw new Error("Enter an amount above zero");
  return graph(`/${account}`, token, { method: "POST", params: { spend_cap: String(Math.round(v * 100)) } });
});
