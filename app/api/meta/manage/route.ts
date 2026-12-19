import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// POST { action, ids, status? } -> changes several campaigns at once.
//  pause / resume / archive / delete set that status. restore brings an archived campaign back (status: ACTIVE or PAUSED).
//  duplicate makes a paused copy of each campaign.
const STATUS: Record<string, string> = { pause: "PAUSED", resume: "ACTIVE", archive: "ARCHIVED", delete: "DELETED" };
export const POST = handler(async ({ token, req }) => {
  const { action, ids, status: back } = (await req.json()) as { action: string; ids: string[]; status?: string };
  if (!Array.isArray(ids) || !ids.length) throw new Error("Select at least one campaign");
  const status = action === "restore" ? (back === "ACTIVE" ? "ACTIVE" : "PAUSED") : STATUS[action];
  if (action !== "duplicate" && !status) throw new Error("Unknown action");
  const res = await Promise.allSettled(ids.map((id) => action === "duplicate"
    ? graph(`/${id}/copies`, token, { method: "POST", params: { deep_copy: "true", status_option: "PAUSED" } })
    : graph(`/${id}`, token, { method: "POST", params: { status } })));
  const failed = res.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
  return { ok: res.length - failed.length, failed: failed.map((f) => f.reason.message) };
});
