"use client";
import { useState } from "react";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/ui";

export type PagePost = { id: string; message: string; created: string; scheduled: number | null; published: boolean; picture: string | null; images: string[]; type: "video" | "photo" | "link" | "status"; videoId: string | null; permalink: string; link: string; reactions: number; comments: number; shares: number };

// Plays a video post. Tries the video file first; if Facebook does not share it, falls back to Facebook's own player.
export function VideoPlayer({ page, post }: { page: string; post: PagePost }) {
  const { t } = useI18n();
  const v = useApi(post.videoId ? `/api/meta/page?page=${page}&kind=video&id=${post.videoId}` : null);
  const [bad, setBad] = useState(false);
  const src: string | undefined = v.data?.source;
  if (v.loading && !v.data) return <div className="skel aspect-video w-full" />;
  if (src && !bad) return <video controls playsInline preload="metadata" poster={post.picture || undefined} src={src} onError={() => setBad(true)} className="aspect-video w-full rounded-xl bg-black" />;
  if (post.permalink) return <iframe title={t("pg.video")} src={`https://www.facebook.com/plugins/video.php?height=315&href=${encodeURIComponent(post.permalink)}&show_text=false&width=560`} className="aspect-video w-full rounded-xl border-0 bg-black" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />;
  return <div className="grid aspect-video w-full place-items-center rounded-xl bg-canvas text-ink-mute"><Icon n="video" size={28} /></div>;
}

// Small picture used in lists. Video posts get a play badge.
export function Thumb({ post, size = 72 }: { post: Pick<PagePost, "picture" | "type">; size?: number }) {
  return (
    <div className="relative shrink-0 overflow-hidden rounded-xl bg-canvas" style={{ width: size, height: size }}>
      {post.picture ? <img src={post.picture} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center text-ink-mute"><Icon n={post.type === "video" ? "video" : "creatives"} size={22} /></div>}
      {post.type === "video" && <span className="absolute inset-0 grid place-items-center bg-black/25 text-white"><Icon n="play" size={20} /></span>}
    </div>
  );
}
