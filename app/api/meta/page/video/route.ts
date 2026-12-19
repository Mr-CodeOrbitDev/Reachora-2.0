import { graph, graphForm, pageToken } from "@/lib/meta"; import { handler } from "@/lib/route";
// Chunked video upload, so each request stays small enough for the server.
//  JSON { page, phase: "start", size }                      -> { upload_session_id, video_id, start_offset, end_offset }
//  multipart { page, session, start, chunk }                -> { start_offset, end_offset }
//  JSON { page, phase: "finish", session, title, description, scheduleAt? } -> { success }
export const POST = handler(async ({ token, req }) => {
  if ((req.headers.get("content-type") || "").includes("multipart/form-data")) {
    const fd = await req.formData();
    const page = String(fd.get("page") || ""), chunk = fd.get("chunk") as File | null;
    if (!page || !chunk) throw new Error("Missing video data");
    const pt = await pageToken(token, page);
    const out = new FormData();
    out.append("upload_phase", "transfer"); out.append("upload_session_id", String(fd.get("session"))); out.append("start_offset", String(fd.get("start")));
    out.append("video_file_chunk", chunk, "chunk");
    return graphForm(`/${page}/videos`, pt, out);
  }
  const b = await req.json();
  const pt = await pageToken(token, b.page);
  if (b.phase === "start") return graph(`/${b.page}/videos`, pt, { method: "POST", params: { upload_phase: "start", file_size: String(b.size) } });
  if (b.phase === "finish") {
    const params: Record<string, string> = { upload_phase: "finish", upload_session_id: String(b.session) };
    if (b.title) params.title = String(b.title);
    if (b.description) params.description = String(b.description);
    if (b.scheduleAt) {
      const ts = Math.floor(new Date(b.scheduleAt).getTime() / 1000);
      if (!(ts > Date.now() / 1000 + 600)) throw new Error("Pick a time at least 10 minutes from now");
      params.published = "false"; params.scheduled_publish_time = String(ts);
    }
    return graph(`/${b.page}/videos`, pt, { method: "POST", params });
  }
  throw new Error("Unknown step");
});
