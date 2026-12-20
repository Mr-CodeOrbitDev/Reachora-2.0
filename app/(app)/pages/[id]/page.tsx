"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import ErrorBox from "@/components/ErrorBox";
import PermBanner from "@/components/PermBanner";
import { type PagePost } from "@/components/PostMedia";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon } from "@/components/ui";

const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const TIP_KEY = "reachora_tip_sched";

function Avatar({ url, name, size }: { url?: string; name?: string; size: number }) {
  const s = { width: size, height: size };
  return url
    ? <img src={url} alt="" referrerPolicy="no-referrer" style={s} className="shrink-0 rounded-full object-cover" />
    : <span style={s} className="grid shrink-0 place-items-center rounded-full bg-navy font-bold text-brand">{String(name || "?").charAt(0).toUpperCase()}</span>;
}

export default function PageHome() {
  const params = useParams() as any;
  const pageId = String(params?.id || "");
  const { t, lang } = useI18n();
  const info = useApi(pageId ? `/api/meta/page?page=${pageId}&kind=info` : null);
  const convs = useApi(pageId ? `/api/meta/page?page=${pageId}&kind=conversations` : null);
  const sched = useApi(pageId ? `/api/meta/page?page=${pageId}&kind=scheduled` : null);
  const [tab, setTab] = useState<"posts" | "scheduled">("posts");
  const [posts, setPosts] = useState<PagePost[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [tip, setTip] = useState(false);

  useEffect(() => { try { setTip(localStorage.getItem(TIP_KEY) !== "1"); } catch { setTip(true); } }, []);
  const closeTip = () => { setTip(false); try { localStorage.setItem(TIP_KEY, "1"); } catch {} };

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
  const convList = (convs.data?.data || []) as any[];
  const unread = useMemo(() => convList.reduce((a, c) => a + (c.unread || 0), 0), [convList]);
  // Only the latest conversations are counted, so a full batch means the real number may be higher.
  const unreadMore = convList.length >= 25;
  const schedCount = (sched.data?.data || []).length;
  // Only the best-performing post gets the highlighted Boost button; the rest stay quiet.
  const topReact = useMemo(() => Math.max(0, ...posts.map((p) => p.reactions || 0)), [posts]);
  const followers = Number(pg?.followers_count || 0);
  const likes = Number(pg?.fan_count || 0);

  const when = (p: PagePost) => {
    const d = p.scheduled ? new Date(p.scheduled * 1000) : new Date(p.created);
    const loc = lang === "bn" ? "bn-BD" : "en";
    if (tab === "scheduled") return d.toLocaleString(loc, { dateStyle: "medium", timeStyle: "short" });
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    const rtf = new Intl.RelativeTimeFormat(loc, { numeric: "auto" });
    if (mins < 60) return rtf.format(-Math.max(mins, 1), "minute");
    if (mins < 1440) return rtf.format(-Math.round(mins / 60), "hour");
    if (mins < 10080) return rtf.format(-Math.round(mins / 1440), "day");
    return d.toLocaleDateString(loc, { dateStyle: "medium" });
  };

  // "New post" is the big Create post button above, so it is not repeated here.
  const actions: [string, string, string, boolean][] = [
    ["boost", t("pg.advertise"), `/boost?page=${pageId}`, false],
    ["message", t("pg.inbox"), `/pages/${pageId}/inbox`, false],
    ["external", t("pg.onfb"), pg?.link || "", true],
  ];

  return (
    <>
      <Link href="/pages" className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("pg.back")}</Link>
      <PermBanner />

      {/* Header: cover, avatar, name, followers, create post */}
      <section className="card overflow-hidden">
        <div className={cx("relative bg-gradient-to-br from-navy via-navy-700 to-azure md:h-48", pg?.cover?.source ? "h-32" : "h-20")}>
          {pg?.cover?.source && <img src={pg.cover.source} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
        </div>
        <div className="px-4 pb-4">
          {/* relative + z-10 so the cover image can never paint over the profile photo */}
          <div className="relative z-10 -mt-11 w-fit rounded-full ring-4 ring-[rgb(var(--card))]"><Avatar url={pg?.picture?.data?.url} name={pg?.name} size={84} /></div>
          <h1 className="mt-2.5 text-[22px] font-bold leading-tight">{pg?.name || (info.loading ? "…" : t("pg.title"))}</h1>
          {pg?.category && <p className="text-[13px] text-ink-soft">{pg.category}</p>}
          <div className="mt-3 flex gap-6">
            <div><p className="text-xl font-bold tabular-nums leading-tight">{compact(followers)}</p><p className="text-xs text-ink-soft">{t("pg.fbfollowers")}</p></div>
            {likes !== followers && <div><p className="text-xl font-bold tabular-nums leading-tight">{compact(likes)}</p><p className="text-xs text-ink-soft">{cap(t("pg.likes"))}</p></div>}
          </div>
          <Link href={`/pages/${pageId}/new`} className="btn btn-primary mt-4 w-full"><Icon n="edit" size={18} />{t("pg.createpost")}</Link>
        </div>
      </section>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-2">
        {actions.map(([icon, label, href, ext]) => {
          const inner = <><span className="grid h-11 w-11 place-items-center rounded-full bg-azure/10 text-azure"><Icon n={icon} size={21} /></span><span className="w-full truncate text-center text-xs font-semibold">{label}</span></>;
          const cls = "flex flex-col items-center gap-1.5 rounded-xl py-2 transition-colors hover:bg-canvas active:scale-[.97]";
          if (ext) return href ? <a key={label} href={href} target="_blank" rel="noreferrer" className={cls}>{inner}</a> : <span key={label} className={cx(cls, "opacity-45")}>{inner}</span>;
          return <Link key={label} href={href} className={cls}>{inner}</Link>;
        })}
      </div>

      {/* To-do list */}
      <section className="space-y-2.5">
        <h2 className="text-lg font-bold">{t("pg.todo")}</h2>
        <div className="card divide-y divide-line">
          <Link href={`/pages/${pageId}/inbox`} className="flex min-h-[56px] items-center gap-3 px-4 py-3 transition-colors hover:bg-canvas/60">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas"><Icon n="message" size={20} /></span>
            <span className="flex-1 text-[15px] font-semibold">{t("pg.msgs")}</span>
            {convs.loading && !convs.data ? <span className="skel h-4 w-16" /> : <span className="flex items-center gap-2 text-[13px] text-ink-soft">{unread > 0 ? `${unread}${unreadMore ? "+" : ""} ${t("pg.unread")}` : t("pg.allread")}{unread > 0 && <span className="h-2 w-2 rounded-full bg-bad" />}</span>}
          </Link>
          <button onClick={() => setTab("scheduled")} className="flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-canvas/60">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-canvas"><Icon n="calendar" size={20} /></span>
            <span className="flex-1 text-[15px] font-semibold">{t("pg.scheduled")}</span>
            <span className="text-[13px] text-ink-soft">{sched.loading && !sched.data ? "" : schedCount}</span>
          </button>
        </div>
      </section>

      {/* Recent posts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t("pg.recent")}</h2>
          <div className="grid grid-cols-2 rounded-ctl bg-canvas p-0.5">
            {([["posts", "pg.published"], ["scheduled", "pg.scheduled"]] as const).map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={cx("min-h-[36px] rounded-xl px-3.5 text-[13px] font-semibold transition-all", tab === k ? "bg-white text-ink shadow-card" : "text-ink-soft")}>{t(label)}</button>
            ))}
          </div>
        </div>

        {tip && (
          <div className="card flex items-start gap-3 border-amber/30 bg-amber/10 p-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber/20 text-amber"><Icon n="calendar" size={24} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium leading-snug">{t("pg.tipsched")}</p>
              <Link href={`/pages/${pageId}/new`} className="mt-1 inline-block text-[13px] font-bold text-azure">{t("pg.schedbtn")}</Link>
            </div>
            <button onClick={closeTip} aria-label={t("close")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-soft"><Icon n="x" size={18} /></button>
          </div>
        )}

        <ErrorBox error={err || info.error} />
        {loading && posts.length === 0 && <div className="space-y-3"><Skeleton className="h-80 rounded-xl2" /><Skeleton className="h-40 rounded-xl2" /></div>}
        {!loading && !err && posts.length === 0 && <Empty icon="creatives" text={tab === "posts" ? t("pg.noposts") : t("pg.noscheduled")} />}

        <div className="stagger grid items-start gap-3.5 md:grid-cols-2">
          {posts.map((p) => <PostCard key={p.id} p={p} pageId={pageId} pg={pg} tab={tab} when={when(p)} hot={tab === "posts" && topReact > 0 && p.reactions === topReact} />)}
        </div>
        {after && <button className="btn btn-ghost w-full" disabled={loading} onClick={() => load(true, after)}>{loading ? t("loading") : t("pg.more")}</button>}
      </section>
    </>
  );
}

function PostCard({ p, pageId, pg, tab, when, hot }: { p: PagePost; pageId: string; pg: any; tab: "posts" | "scheduled"; when: string; hot: boolean }) {
  const { t } = useI18n();
  const [full, setFull] = useState(false);
  const href = `/pages/${pageId}/post/${encodeURIComponent(p.id)}`;
  const long = (p.message || "").length > 140;
  const hasText = !!(p.message || "").trim();
  return (
    <article className="card overflow-hidden">
      <div className="flex items-center gap-2.5 px-3.5 pt-3.5">
        <Avatar url={pg?.picture?.data?.url} name={pg?.name} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-bold leading-tight">{pg?.name}</p>
          <p className="flex items-center gap-1 text-[11px] text-ink-mute">{tab === "scheduled" && <Icon n="clock" size={12} />}{tab === "scheduled" ? `${t("pg.goeslive")}: ` : ""}{when}</p>
        </div>
        {p.permalink && <a href={p.permalink} target="_blank" rel="noreferrer" aria-label={t("pg.onfb")} className="grid h-9 w-9 place-items-center rounded-full text-ink-soft"><Icon n="external" size={17} /></a>}
      </div>

      {/* A post with only a photo or video has no text: show nothing instead of a "(photo or video)" placeholder. */}
      {(hasText || !p.picture) && (
        <div className="px-3.5 pb-2.5 pt-2.5">
          <p className={cx("whitespace-pre-line break-words text-[14px] leading-snug", !hasText && "italic text-ink-mute", !full && "line-clamp-4")}>{hasText ? p.message : t("pg.nomsg")}</p>
          {long && <button onClick={() => setFull(!full)} className="mt-0.5 text-[13px] font-semibold text-ink-soft">{full ? t("pg.seeless") : t("pg.seemore")}</button>}
        </div>
      )}
      {!hasText && p.picture && <div className="h-2.5" />}

      {p.picture && (
        <Link href={href} className="relative block w-full bg-canvas">
          <img src={p.picture} alt="" loading="lazy" referrerPolicy="no-referrer" className={cx("w-full object-cover", p.type === "video" ? "aspect-video" : "max-h-[460px]")} />
          {p.type === "video" && <span className="absolute inset-0 grid place-items-center bg-black/20"><span className="grid h-16 w-16 place-items-center rounded-full bg-black/55 text-white"><Icon n="play" size={28} /></span></span>}
          {p.images.length > 1 && <span className="chip absolute right-2.5 top-2.5 bg-black/55 text-white"><Icon n="creatives" size={13} />{p.images.length}</span>}
        </Link>
      )}

      <div className="flex items-center justify-between gap-3 px-3.5 py-3 text-[13px] text-ink-soft">
        <span className="flex items-center gap-1.5 font-semibold text-ink"><span className="grid h-5 w-5 place-items-center rounded-full bg-azure text-white"><Icon n="thumb" size={11} /></span>{compact(p.reactions)}</span>
        <span>{compact(p.comments)} {t("pg.comments").toLowerCase()} · {compact(p.shares)} {t("pg.shares").toLowerCase()}</span>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-3.5 py-3">
        <Link href={href} className="text-[13px] font-bold text-azure">{t("pg.details")}</Link>
        {tab === "posts" && <Link href={`/boost?page=${pageId}&post=${encodeURIComponent(p.id)}`} className={cx("btn btn-sm", hot ? "btn-primary" : "btn-ghost")}><Icon n="boost" size={16} />{t("pg.boostpost")}</Link>}
      </div>
    </article>
  );
}
