import { graph, pageToken } from "@/lib/meta"; import { handler } from "@/lib/route";

// Everything about one Facebook Page: its posts, comments, messages. Uses the page's own access token.
const POST_FIELDS = "id,message,story,created_time,full_picture,permalink_url,status_type,is_published,scheduled_publish_time,attachments{media_type,type,target{id},url,title,media{image{src}},subattachments{media{image{src}},type}},reactions.summary(true).limit(0),comments.summary(true).limit(0),shares";
const COMMENT_FIELDS = "id,message,from{id,name,picture{url}},created_time,like_count,comment_count,is_hidden,user_likes,can_hide,can_like,can_reply_privately,attachment{type,url,media{image{src}}}";

const shape = (p: any) => {
  const a = p.attachments?.data?.[0];
  const media = String(a?.media_type || a?.type || "");
  const isVideo = /video/i.test(media) || p.status_type === "added_video";
  const subs: string[] = ((a?.subattachments?.data || []) as any[]).map((s) => s?.media?.image?.src).filter(Boolean);
  const imgs = subs.length ? subs : [a?.media?.image?.src || p.full_picture].filter(Boolean);
  return {
    id: p.id, message: p.message || p.story || "", created: p.created_time, scheduled: p.scheduled_publish_time || null, published: p.is_published !== false,
    picture: p.full_picture || imgs[0] || null, images: imgs, type: isVideo ? "video" : imgs.length ? "photo" : a?.type === "share" || media === "link" ? "link" : "status",
    videoId: isVideo ? a?.target?.id || null : null, permalink: p.permalink_url || "", link: a?.url || "",
    reactions: p.reactions?.summary?.total_count || 0, comments: p.comments?.summary?.total_count || 0, shares: p.shares?.count || 0,
  };
};
const shapeComment = (c: any) => ({
  id: c.id, message: c.message || "", created: c.created_time, likes: c.like_count || 0, replies: c.comment_count || 0, hidden: !!c.is_hidden, liked: !!c.user_likes,
  name: c.from?.name || "Facebook user", fromId: c.from?.id || "", avatar: c.from?.picture?.data?.url || null, canPrivate: !!c.can_reply_privately,
  image: c.attachment?.media?.image?.src || null,
});

export const GET = handler(async ({ token, q }) => {
  const kind = q.get("kind") || "posts", page = q.get("page") || "", after = q.get("after") || "";
  if (!page) throw new Error("Page is required");
  const pt = await pageToken(token, page);
  const paging = (r: any) => ({ next: r.paging?.next ? r.paging?.cursors?.after || null : null });

  if (kind === "posts" || kind === "scheduled") {
    const params: Record<string, string> = { fields: POST_FIELDS, limit: "15" };
    if (after) params.after = after;
    const r = await graph(`/${page}/${kind === "posts" ? "posts" : "scheduled_posts"}`, pt, { params });
    return { data: ((r.data || []) as any[]).map(shape), paging: paging(r) };
  }
  if (kind === "post") return shape(await graph(`/${q.get("id")}`, pt, { params: { fields: POST_FIELDS } }));
  if (kind === "info") return graph(`/${page}`, pt, { params: { fields: "id,name,about,category,fan_count,followers_count,link,picture{url},cover{source}" } });
  if (kind === "comments" || kind === "replies") {
    const parent = q.get(kind === "comments" ? "post" : "comment");
    const params: Record<string, string> = { fields: COMMENT_FIELDS, limit: "30", order: "reverse_chronological" };
    if (kind === "comments") params.filter = "toplevel";
    if (after) params.after = after;
    const r = await graph(`/${parent}/comments`, pt, { params });
    return { data: ((r.data || []) as any[]).map(shapeComment), paging: paging(r) };
  }
  if (kind === "video") return graph(`/${q.get("id")}`, pt, { params: { fields: "source,picture,length,permalink_url,title,description" } });
  if (kind === "conversations") {
    const r = await graph(`/${page}/conversations`, pt, { params: { fields: "id,updated_time,snippet,unread_count,message_count,participants", limit: "25", platform: "messenger" } });
    return { data: ((r.data || []) as any[]).map((c) => {
      const other = ((c.participants?.data || []) as any[]).find((x) => x.id !== page) || {};
      return { id: c.id, updated: c.updated_time, snippet: c.snippet || "", unread: c.unread_count || 0, name: other.name || "Facebook user", userId: other.id || "" };
    }) };
  }
  if (kind === "messages") {
    const r = await graph(`/${q.get("conv")}/messages`, pt, { params: { fields: "id,message,from,created_time,attachments{image_data,file_url,name,mime_type}", limit: "50" } });
    return { data: ((r.data || []) as any[]).map((m) => ({ id: m.id, text: m.message || "", created: m.created_time, mine: m.from?.id === page, name: m.from?.name || "", image: m.attachments?.data?.[0]?.image_data?.url || null, file: m.attachments?.data?.[0]?.file_url || null })).reverse() };
  }
  throw new Error("Unknown request");
});

export const POST = handler(async ({ token, req }) => {
  const b = await req.json();
  if (!b.page) throw new Error("Page is required");
  const pt = await pageToken(token, b.page);
  const post = (path: string, params: Record<string, string>) => graph(path, pt, { method: "POST", params });
  const need = (v: any, msg: string) => { if (!String(v ?? "").trim()) throw new Error(msg); };

  switch (b.action) {
    case "post": {
      const params: Record<string, string> = {};
      if (b.message) params.message = String(b.message);
      if (b.link) params.link = String(b.link);
      if (Array.isArray(b.media) && b.media.length) params.attached_media = JSON.stringify(b.media.map((id: string) => ({ media_fbid: id })));
      if (!params.message && !params.attached_media && !params.link) throw new Error("Write something or add a photo first");
      if (b.scheduleAt) {
        const ts = Math.floor(new Date(b.scheduleAt).getTime() / 1000);
        if (!(ts > Date.now() / 1000 + 600)) throw new Error("Pick a time at least 10 minutes from now");
        params.published = "false"; params.scheduled_publish_time = String(ts);
      }
      return post(`/${b.page}/feed`, params);
    }
    case "edit": need(b.id, "Post is required"); need(b.message, "The post text cannot be empty"); return post(`/${b.id}`, { message: String(b.message) });
    case "delete": return graph(`/${b.id}`, pt, { method: "DELETE" });
    case "comment": case "reply": need(b.message, "Write a reply first"); return post(`/${b.id}/comments`, { message: String(b.message) });
    case "like": return b.on === false ? graph(`/${b.id}/likes`, pt, { method: "DELETE" }) : post(`/${b.id}/likes`, {});
    case "hide": return post(`/${b.id}`, { is_hidden: b.hidden === false ? "false" : "true" });
    case "delcomment": return graph(`/${b.id}`, pt, { method: "DELETE" });
    case "private": need(b.message, "Write a message first"); return post(`/${b.id}/private_replies`, { message: String(b.message) });
    case "send": {
      need(b.text, "Write a message first"); need(b.userId, "Recipient is required");
      const base = { recipient: JSON.stringify({ id: b.userId }), message: JSON.stringify({ text: String(b.text) }) };
      try { return await post(`/${b.page}/messages`, { ...base, messaging_type: "RESPONSE" }); }
      catch (e: any) {
        // Outside the 24 hour window a human agent tag is allowed for up to 7 days.
        try { return await post(`/${b.page}/messages`, { ...base, messaging_type: "MESSAGE_TAG", tag: "HUMAN_AGENT" }); } catch { throw e; }
      }
    }
    default: throw new Error("Unknown action");
  }
});
