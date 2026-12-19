"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import ErrorBox from "@/components/ErrorBox";
import PermBanner from "@/components/PermBanner";
import { Thumb, type PagePost } from "@/components/PostMedia";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

export default function PageHome() {
  const params = useParams() as any;
  const pageId = String(params?.id || "");
  const { t } = useI18n();
  const info = useApi(pageId ? `/api/meta/page?page=${pageId}&kind=info` : null);
  const [tab, setTab] = useState<"posts" | "scheduled">("posts");
  const [posts, setPosts] = useState<PagePost[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async (more: boolean, cursor: string | null) => {
    if (!pageId) return;
    setLoading(true); setErr("");
    try {
      const d = await api(`/api/meta/page?page=${pageId}&kind=${tab}${more && cursor ? `&after=${cursor}` : ""}`);
      setPosts((p) => (more ? [...p, ...(d.data as PagePost[])] : (d.data as PagePost[])));
      setAfter(d.paging?.next || null);
    } catch (e: any) { setErr(e.message); }
    setLoading(false);
  }, [pageId, tab]);

  useEffect(() => { setPosts([]); load(false, null); }, [load]);
  useEffect(() => {
    const h = () => { load(false, null); };
    window.addEventListener("reachora:refresh", h);
    return () => window.removeEventListener("reachora:refresh", h);
  }, [load]);

  const pg = info.data;
  const date = (p: PagePost) => (p.scheduled ? new Date(p.scheduled * 1000) : new Date(p.created)).toLocaleString();

  return (
    <>
      <PageHead title={pg?.name || t("pg.title")} sub={pg?.category} back={<Link href="/pages" className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("pg.back")}</Link>} />
      <PermBanner />

      <section className="card flex items-center gap-4 p-4">
        {pg?.picture?.data?.url ? <img src={pg.picture.data.url} alt="" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-full object-cover" /> : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-navy text-xl font-bold text-brand">{String(pg?.name || "?").charAt(0).toUpperCase()}</span>}
        <div className="grid min-w-0 flex-1 grid-cols-2 gap-3 text-sm">
          <div><p className="text-[11px] text-ink-mute">{t("pg.likes")}</p><p className="font-bold tabular-nums">{Number(pg?.fan_count || 0).toLocaleString()}</p></div>
          <div><p className="text-[11px] text-ink-mute">{t("pg.followers")}</p><p className="font-bold tabular-nums">{Number(pg?.followers_count || 0).toLocaleString()}</p></div>
        </div>
        {pg?.link && <a href={pg.link} target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-azure"><Icon n="external" size={18} /></a>}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Link href={`/pages/${pageId}/new`} className="btn btn-primary"><Icon n="plus" size={18} />{t("pg.newpost")}</Link>
        <Link href={`/pages/${pageId}/inbox`} className="btn btn-ghost"><Icon n="message" size={18} />{t("pg.inbox")}</Link>
      </div>

      <div className="grid grid-cols-2 rounded-ctl bg-canvas p-1">
        {([["posts", "pg.published"], ["scheduled", "pg.scheduled"]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={cx("min-h-[44px] rounded-xl text-sm font-semibold transition-all", tab === k ? "bg-white text-ink shadow-card" : "text-ink-soft")}>{t(label)}</button>
        ))}
      </div>

      <ErrorBox error={err || info.error} />
      {loading && posts.length === 0 && <div className="space-y-3"><Skeleton className="h-28 rounded-xl2" /><Skeleton className="h-28 rounded-xl2" /></div>}
      {!loading && !err && posts.length === 0 && <Empty icon="creatives" text={tab === "posts" ? t("pg.noposts") : t("pg.noscheduled")} />}

      <div className="stagger grid gap-3.5 md:grid-cols-2">
        {posts.map((p) => (
          <article key={p.id} className="card overflow-hidden">
            <Link href={`/pages/${pageId}/post/${encodeURIComponent(p.id)}`} className="flex gap-3 p-3.5 transition-colors hover:bg-canvas/60">
              <Thumb post={p} size={84} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-3 break-words text-[13px] leading-snug">{p.message || t("pg.nomsg")}</p>
                <p className="mt-1 text-[11px] text-ink-mute">{tab === "scheduled" ? `${t("pg.goeslive")}: ` : ""}{date(p)}</p>
                <div className="mt-1.5 flex gap-3.5 text-xs font-semibold text-ink-soft">
                  <span className="flex items-center gap-1"><Icon n="thumb" size={14} />{p.reactions}</span>
                  <span className="flex items-center gap-1"><Icon n="comment" size={14} />{p.comments}</span>
                  <span className="flex items-center gap-1"><Icon n="share" size={14} />{p.shares}</span>
                </div>
              </div>
            </Link>
            <div className="flex gap-2 border-t border-line bg-canvas/50 p-2.5">
              <Link href={`/pages/${pageId}/post/${encodeURIComponent(p.id)}`} className="btn btn-sm btn-ghost flex-1"><Icon n="eye" size={16} />{t("pg.open")}</Link>
              {tab === "posts" && <Link href={`/boost?page=${pageId}&post=${encodeURIComponent(p.id)}`} className="btn btn-sm btn-primary flex-1"><Icon n="boost" size={16} />{t("nav.boost")}</Link>}
            </div>
          </article>
        ))}
      </div>
      {after && <button className="btn btn-ghost w-full" disabled={loading} onClick={() => load(true, after)}>{loading ? t("loading") : t("pg.more")}</button>}
    </>
  );
}
