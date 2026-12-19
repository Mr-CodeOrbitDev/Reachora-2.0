import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
// GET -> which permissions this person has granted to the app.
export const GET = handler(async ({ token }) => {
  const r = await graph("/me/permissions", token);
  const granted = ((r.data || []) as any[]).filter((p) => p.status === "granted").map((p) => p.permission as string);
  return { granted };
});
