import { graph } from "@/lib/meta"; import { handler } from "@/lib/route";
export const GET = handler(({ token, q }) => graph(`/${q.get("account")}/adimages`, token, { params: { fields: "hash,url,name,created_time", limit: "60" } }));
export const POST = handler(async ({ token, req }) => {
  const fd = await req.formData();
  const f = fd.get("file");
  const account = String(fd.get("account") || "");
  if (!(f instanceof File) || !f.size) throw new Error("Choose an image first");
  if (!account || /[\/?#&\s\\%]/.test(account)) throw new Error("Invalid request");
  const bytes = Buffer.from(await f.arrayBuffer()).toString("base64");
  const r = await graph(`/${account}/adimages`, token, { method: "POST", params: { bytes, name: f.name } });
  const img: any = Object.values(r.images || {})[0];
  if (!img) throw new Error("Meta did not accept this image");
  return { hash: img.hash, url: img.url };
});

export const DELETE = handler(({ token, q }) => graph(`/${q.get("account")}/adimages`, token, { method: "DELETE", params: { hash: String(q.get("hash") || "") } }));
