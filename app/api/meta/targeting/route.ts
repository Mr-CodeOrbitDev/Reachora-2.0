import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?kind=location|interest|locale&q=text -> search for places, interests or languages to target.
export const GET = handler(async ({ token, q }) => {
  const kind = q.get("kind"), term = (q.get("q") || "").trim();
  if (term.length < 2) return { data: [] };
  const params: Record<string, string> = { q: term, limit: "12" };
  if (kind === "location") { params.type = "adgeolocation"; params.location_types = JSON.stringify(["country", "region", "city"]); }
  else if (kind === "interest") params.type = "adinterest";
  else if (kind === "locale") params.type = "adlocale";
  else throw new Error("Unknown search");
  return graph("/search", token, { params });
});
