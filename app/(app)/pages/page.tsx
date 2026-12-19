"use client";
import Link from "next/link";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import PermBanner from "@/components/PermBanner";
import ErrorBox from "@/components/ErrorBox";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

export default function PagesList() {
  const { t } = useI18n();
  const pages = useApi("/api/meta/pages");
  const list: any[] = pages.data?.data || [];
  return (
    <>
      <PageHead title={t("pg.title")} sub={t("pg.sub")} />
      <PermBanner />
      <ErrorBox error={pages.error} />
      {pages.loading && !pages.data && <div className="grid gap-3 md:grid-cols-2"><Skeleton className="h-24 rounded-xl2" /><Skeleton className="h-24 rounded-xl2" /></div>}
      {pages.data && list.length === 0 && <Empty icon="pages" text={t("pg.none")} />}
      <div className="stagger grid gap-3 md:grid-cols-2">
        {list.map((p) => (
          <Link key={p.id} href={`/pages/${p.id}`} className="card flex items-center gap-3.5 p-4 transition-colors hover:bg-canvas">
            {p.picture?.data?.url ? <img src={p.picture.data.url} alt="" referrerPolicy="no-referrer" className="h-14 w-14 shrink-0 rounded-full object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-navy text-lg font-bold text-brand">{String(p.name || "?").charAt(0).toUpperCase()}</span>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold">{p.name}</p>
              <p className="truncate text-xs text-ink-soft">{p.category || ""}</p>
              {typeof p.fan_count === "number" && <p className="mt-0.5 text-xs text-ink-mute">{p.fan_count.toLocaleString()} {t("pg.likes")}</p>}
            </div>
            <Icon n="chevron-right" size={18} className="shrink-0 text-ink-mute" />
          </Link>
        ))}
      </div>
    </>
  );
}
