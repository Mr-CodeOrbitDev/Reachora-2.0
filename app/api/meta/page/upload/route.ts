import { graphForm, pageToken } from "@/lib/meta"; import { handler } from "@/lib/route";
// POST multipart { page, file } -> uploads one photo (not published yet). Returns { id } to attach to a new post.
export const POST = handler(async ({ token, req }) => {
  const fd = await req.formData();
  const page = String(fd.get("page") || ""), file = fd.get("file") as File | null;
  if (!page || !file) throw new Error("Choose a photo first");
  const pt = await pageToken(token, page);
  const out = new FormData();
  out.append("source", file, file.name || "photo.jpg");
  out.append("published", "false");
  return graphForm(`/${page}/photos`, pt, out);
});
