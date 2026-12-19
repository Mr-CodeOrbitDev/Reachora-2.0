import { createHash } from "crypto";
import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token, q }) => graph(`/${q.get("account")}/customaudiences`, token, { params: { fields: "id,name,subtype,approximate_count_lower_bound,approximate_count_upper_bound", limit: "100" } }));
export const POST = handler(async ({ token, req }) => {
  const b = await req.json(); const acc = b.account;
  if (b.kind === "lookalike") return graph(`/${acc}/customaudiences`, token, { method: "POST", params: { name: b.name, subtype: "LOOKALIKE", origin_audience_id: b.source,
    lookalike_spec: JSON.stringify({ type: "similarity", country: String(b.country).toUpperCase(), ratio: Number(b.size) / 100 }) } });
  const a = await graph(`/${acc}/customaudiences`, token, { method: "POST", params: { name: b.name, subtype: "CUSTOM", description: "Created in Reachora", customer_file_source: "USER_PROVIDED_ONLY" } });
  const hashes = String(b.emails || "").split(/[\s,;]+/).filter((e) => e.includes("@")).map((e) => createHash("sha256").update(e.trim().toLowerCase()).digest("hex"));
  if (hashes.length) await graph(`/${a.id}/users`, token, { method: "POST", params: { payload: JSON.stringify({ schema: "EMAIL_SHA256", data: hashes }) } });
  return { id: a.id, uploaded: hashes.length };
});

export const DELETE = handler(({ token, q }) => graph(`/${q.get("id")}`, token, { method: "DELETE" }));
