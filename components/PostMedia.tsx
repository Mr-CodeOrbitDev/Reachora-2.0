"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Icon } from "@/components/ui";

export type PagePost = { id: string; message: string; created: string; scheduled: number | null; published: boolean; picture: string | null; images: string[]; type: "video" | "photo" | "link" | "status"; videoId: string | null; permalink: string; link: string; reactions: number; comments: number; shares: number };

// Plays a video post at its original shape. Starts muted (phones only allow silent autoplay); the viewer can unmute with the controls.
// Tries the video file first; if Facebook does not share it, falls back to Facebook's own player.
export function VideoPlayer({ page, post }: { page: string; post: PagePost }) {
  const { t } = useI18n();
  const v = useApi(post.videoId ? `/api/meta/page?page=${page}&kind=video&id=${post.videoId}` : null);
  const [bad, setBad] = useState(false);
  const src: string | undefined = v.data?.source;
  if (v.loading && !v.data) return <div className="skel aspect-video w-full" />;
  if (src && !bad) return <video controls autoPlay muted playsInline preload="auto" poster={post.picture || undefined} src={src} onError={() => setBad(true)} className="mx-auto block h-auto max-h-[80vh] w-full rounded-xl bg-black object-contain" />;
  if (post.permalink) return <iframe title={t("pg.video")} src={`https://www.facebook.com/plugins/video.php?height=315&href=${encodeURIComponent(post.permalink)}&show_text=false&width=560&autoplay=true`} className="aspect-video w-full rounded-xl border-0 bg-black" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowFullScreen />;
  return <div className="grid aspect-video w-full place-items-center rounded-xl bg-canvas text-ink-mute"><Icon n="video" size={28} /></div>;
}

// Photo or video shown in the post list, at its original ratio (no cropping).
// A video loads when it scrolls near the screen, plays silently once it is mostly visible, and pauses when it leaves.
export function FeedMedia({ page, post, href }: { page: string; post: PagePost; href: string }) {
  const { t } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [near, setNear] = useState(false);
  const [bad, setBad] = useState(false);
  const [muted, setMuted] = useState(true);
  const isVideo = post.type === "video" && !!post.videoId;
  const v = useApi(isVideo && near ? `/api/meta/page?page=${page}&kind=video&id=${post.videoId}` : null);
  const src: string | undefined = v.data?.source;
  const playing = !!src && !bad;

  useEffect(() => {
    const el = box.current;
    if (!el || !isVideo) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      visible.current = e.intersectionRatio >= 0.6;
      const vd = vid.current;
      if (vd) { if (visible.current) vd.play().catch(() => {}); else vd.pause(); }
    }, { threshold: [0, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, [isVideo]);

  if (!post.picture && !isVideo) return null;
  const fit = "mx-auto block h-auto max-h-[75vh] w-full object-contain";
  return (
    <div ref={box} className={isVideo ? "relative w-full bg-black" : "relative w-full bg-canvas"}>
      {playing
        ? <video ref={vid} src={src} poster={post.picture || undefined} muted={muted} loop playsInline preload="auto" onError={() => setBad(true)} onLoadedData={() => { if (visible.current) vid.current?.play().catch(() => {}); }} className={fit} />
        : post.picture ? <img src={post.picture} alt="" loading="lazy" referrerPolicy="no-referrer" className={fit} /> : <div className="aspect-video w-full" />}
      <Link href={href} aria-label={t("pg.details")} className="absolute inset-0" />
      {isVideo && !playing && <span className="pointer-events-none absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-black/55 text-white"><Icon n="play" size={28} /></span></span>}
      {playing && <button type="button" onClick={() => setMuted((m) => !m)} aria-label="Sound" className="absolute bottom-2.5 right-2.5 z-10 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-base text-white">{muted ? "🔇" : "🔊"}</button>}
      {post.images.length > 1 && <span className="chip pointer-events-none absolute right-2.5 top-2.5 bg-black/55 text-white"><Icon n="creatives" size={13} />{post.images.length}</span>}
    </div>
  );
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
