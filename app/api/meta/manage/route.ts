import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const POST = handler(async ({ token, req }) => {
  const { action, ids } = (await req.json()) as { action: string; ids: string[] };
  const status = action === "pause" ? "PAUSED" : action === "resume" ? "ACTIVE" : "DELETED";
  const res = await Promise.allSettled(ids.map((id) => action === "duplicate"
    ? graph(`/${id}/copies`, token, { method: "POST", params: { deep_copy: "true", status_option: "PAUSED" } })
    : graph(`/${id}`, token, { method: "POST", params: { status } })));
  const failed = res.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
  return { ok: res.length - failed.length, failed: failed.map((f) => f.reason.message) };
});
