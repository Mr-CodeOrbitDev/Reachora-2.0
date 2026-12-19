import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token, q }) => graph(`/${q.get("account")}/ads`, token, { params: { fields: "id,name,effective_status,ad_review_feedback", limit: "100" } }));
