import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET ?page=<page id> -> latest published posts of that page (uses the page's own access token).
export const GET = handler(async ({ token, q }) => {
  const pid = q.get("page");
  if (!pid) throw new Error("Page is required");
  const acc = await graph("/me/accounts", token, { params: { fields: "id,access_token", limit: "100" } });
  const pt = ((acc.data || []) as any[]).find((p) => p.id === pid)?.access_token;
  if (!pt) throw new Error("No access to this page. Reconnect Meta and allow this page.");
  return graph(`/${pid}/published_posts`, pt, { params: { fields: "id,message,full_picture,created_time", limit: "15" } });
});
