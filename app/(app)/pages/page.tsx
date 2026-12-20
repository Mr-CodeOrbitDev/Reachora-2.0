"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import PermBanner from "@/components/PermBanner";
import ErrorBox from "@/components/ErrorBox";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

const compact = (n: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function PagesList() {
  const { t } = useI18n();
  const pages = useApi("/api/meta/pages");
  const [q, setQ] = useState("");
  const all: any[] = pages.data?.data || [];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? all.filter((p) => String(p.name || "").toLowerCase().includes(s) || String(p.category || "").toLowerCase().includes(s)) : all;
  }, [all, q]);

  return (
    <>
      <PageHead title={t("pg.title")} sub={t("pg.sub")} />
      <PermBanner />
      <ErrorBox error={pages.error} />

      {all.length > 3 && (
        <div className="relative">
          <Icon n="search" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input className="field pl-11" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("pg.search")} inputMode="search" />
        </div>
      )}

      {pages.loading && !pages.data && <div className="grid gap-3 md:grid-cols-2"><Skeleton className="h-44 rounded-xl2" /><Skeleton className="h-44 rounded-xl2" /></div>}
      {pages.data && all.length === 0 && <Empty icon="pages" text={t("pg.none")} />}
      {all.length > 0 && list.length === 0 && <Empty icon="search" text={t("pg.nomatch")} />}

      <div className="stagger grid gap-3.5 md:grid-cols-2">
        {list.map((p) => {
          const likes = Number(p.fan_count || 0);
          const followers = Number(p.followers_count || 0);
          // Facebook often reports the same number for both. Show one box instead of two identical ones.
          const same = likes === followers;
          const hasCover = !!p.cover?.source;
          return (
            <article key={p.id} className="card overflow-hidden">
              <Link href={`/pages/${p.id}`} className="block transition-opacity active:opacity-90">
                <div className={`relative bg-gradient-to-br from-navy via-navy-700 to-azure ${hasCover ? "h-20" : "h-14"}`}>
                  {hasCover && <img src={p.cover.source} alt="" referrerPolicy="no-referrer" loading="lazy" className="h-full w-full object-cover" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />
                </div>
                {/* z-10 keeps the avatar and the name above the cover image */}
                <div className="relative z-10 -mt-8 flex items-end gap-3 px-4 pb-3">
                  {p.picture?.data?.url
                    ? <img src={p.picture.data.url} alt="" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-full object-cover ring-4 ring-[rgb(var(--card))]" />
                    : <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-navy text-xl font-bold text-brand ring-4 ring-[rgb(var(--card))]">{String(p.name || "?").charAt(0).toUpperCase()}</span>}
                  <div className="min-w-0 flex-1 pb-1">
                    <p className="truncate text-[16px] font-bold leading-tight">{p.name}</p>
                    <p className="truncate text-xs text-ink-soft">{p.category || ""}</p>
                  </div>
                  <Icon n="chevron-right" size={18} className="mb-2 shrink-0 text-ink-mute" />
                </div>
                <div className="mx-4 mb-3.5 grid grid-cols-2 gap-2">
                  {!same && <div className="rounded-xl bg-canvas px-3 py-2"><p className="text-[11px] text-ink-mute">{cap(t("pg.likes"))}</p><p className="font-bold tabular-nums">{compact(likes)}</p></div>}
                  <div className={`rounded-xl bg-canvas px-3 py-2 ${same ? "col-span-2" : ""}`}><p className="text-[11px] text-ink-mute">{cap(t("pg.followers"))}</p><p className="font-bold tabular-nums">{compact(followers)}</p></div>
                </div>
              </Link>
              <div className="grid grid-cols-2 gap-2 border-t border-line bg-canvas/50 p-2.5">
                <Link href={`/pages/${p.id}/new`} className="btn btn-sm btn-primary"><Icon n="plus" size={16} />{t("pg.newpost")}</Link>
                <Link href={`/pages/${p.id}/inbox`} className="btn btn-sm btn-ghost"><Icon n="message" size={16} />{t("pg.inbox")}</Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
