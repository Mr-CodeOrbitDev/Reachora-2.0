"use client";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/components/Shell";
import { cx, useApi, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useRecs, type Rec } from "@/lib/recs";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

// Opportunity score gauge: a 270 degree arc that fills with the score (0-100).
function Gauge({ score }: { score: number }) {
  const size = 150, stroke = 12, r = (size - stroke) / 2, c = 2 * Math.PI * r, arc = c * 0.75;
  const p = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[135deg]" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--line))" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc} ${c}`} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1d8ef5" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${arc * p} ${c}`} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center"><div><p className="text-4xl font-bold tabular-nums">{Math.round(score)}</p><p className="text-xs text-ink-mute">points</p></div></div>
    </div>
  );
}

function RecCard({ r, adsManager, onDismiss, dismissed }: { r: Rec; adsManager: string; onDismiss: () => void; dismissed: boolean }) {
  const { t } = useI18n();
  const edge = r.tone === "red" ? "!border-l-bad" : r.tone === "amber" ? "!border-l-amber" : "!border-l-azure";
  return (
    <article className={cx("card !border-l-4 p-4", edge)}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-azure/10 text-azure"><Icon n="bulb" size={20} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cx("chip", r.source === "meta" ? "bg-azure/10 text-azure" : "bg-canvas text-ink-soft")}>{r.source === "meta" ? t("rc.meta") : t("rc.tip")}</span>
            {r.points ? <span className="chip bg-azure/10 text-azure">+{r.points} {t("rc.points")}</span> : null}
          </div>
          <h3 className="mt-1.5 text-[15px] font-bold leading-snug">{r.title}</h3>
          {r.sub && <p className="mt-0.5 break-words text-xs font-semibold text-ink-soft">{r.sub}</p>}
          {r.detail && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{r.detail}</p>}
          {r.outcome && <p className="mt-1 text-sm text-ink-soft">{t("rc.outcome")}: <span className="font-semibold text-[#067647]">{r.outcome}</span></p>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {r.href
          ? <Link href={r.href} className="btn btn-sm btn-primary">{r.href === "/support" ? t("rc.fix") : r.href === "/boost" ? t("nav.boost") : t("rc.view")}<Icon n="chevron-right" size={16} /></Link>
          : <a href={adsManager} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">{t("rc.open")}<Icon n="external" size={15} /></a>}
        <button className="btn btn-sm btn-ghost" onClick={onDismiss}>{dismissed ? t("rc.bring") : t("rc.dismiss")}</button>
      </div>
    </article>
  );
}

export default function Recommendations() {
  const { account, accounts } = useAccount();
  const { t } = useI18n();
  const ov = useApi(account ? `/api/meta/overview?account=${account}` : null);
  const acc = accounts.find((a) => a.id === account);
  const recs = useRecs(account, !acc || acc.account_status === undefined || acc.account_status === 1, (ov.data?.campaigns || []) as any[], t);
  const [tab, setTab] = useState<"avail" | "dism">("avail");
  const list = tab === "avail" ? recs.available : recs.dismissed;
  const adsManager = `https://business.facebook.com/adsmanager/manage/campaigns?act=${account.replace("act_", "")}`;

  return (
    <>
      <PageHead title={t("rc.title")} sub={t("rc.sub")} />
      {ov.error && <p className={errc}>{ov.error}</p>}

      {recs.score !== null && (
        <section className="card p-5 text-center"><Gauge score={recs.score} /><p className="mt-1 text-sm font-semibold text-ink-soft">{t("rc.score")}</p></section>
      )}

      <div className="grid grid-cols-2 rounded-ctl bg-canvas p-1">
        {([["avail", "rc.avail", recs.available.length], ["dism", "rc.dism", recs.dismissed.length]] as const).map(([k, label, n]) => (
          <button key={k} onClick={() => setTab(k)} className={cx("flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all", tab === k ? "bg-white text-ink shadow-card" : "text-ink-soft")}>{t(label)}<span className="rounded-full bg-azure/10 px-2 text-xs text-azure">{n}</span></button>
        ))}
      </div>

      {recs.loading && ov.loading ? <Skeleton className="h-36 rounded-xl2" /> : list.length === 0
        ? <Empty icon="bulb" text={tab === "avail" ? t("rc.none") : t("rc.nonedism")} />
        : <div className="stagger space-y-3.5">{list.map((r) => <RecCard key={r.id} r={r} adsManager={adsManager} dismissed={tab === "dism"} onDismiss={() => (tab === "avail" ? recs.dismiss(r.id) : recs.restore(r.id))} />)}</div>}

      <p className="text-xs leading-relaxed text-ink-mute">{t("rc.note")}</p>
    </>
  );
}
