"use client";
import { useRef, useState } from "react";
import { useApi, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import Money from "@/components/Money";
import { DailyBars } from "@/components/SpendChart";
import { Ring, useCountUp } from "@/components/ui";

const RANGES: [string, string, number][] = [["last_7d", "7D", 7], ["last_14d", "14D", 14], ["last_30d", "30D", 30]];

// One slim card area with three slides: Budget, Daily spend, Results. Swipe left or right, or tap a dot.
export default function DashSlider({ account, currency, tot, pct }: { account: string; currency: string; tot: { budget: number; spent: number; remaining: number }; pct: number }) {
  const { t } = useI18n();
  const [range, setRange] = useState(RANGES[2]);
  const [idx, setIdx] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const shownPct = useCountUp(pct);

  const spend = useApi(account ? `/api/meta/insights?account=${account}&preset=${range[0]}&daily=1` : null);
  const sum = useApi(account ? `/api/meta/insights?account=${account}&preset=${range[0]}&summary=1` : null);
  const rows = ((spend.data?.data || []) as any[]).map((r) => ({ date: String(r.date_start), value: Number(r.spend) }));
  const total = rows.reduce((s, r) => s + r.value, 0);
  const s = (sum.data?.data || [])[0] || {};
  const n = (k: string) => Number(s[k] || 0);

  const onScroll = () => {
    const el = box.current; if (!el) return;
    const w = el.clientWidth + 12;
    setIdx(Math.max(0, Math.min(2, Math.round(el.scrollLeft / w))));
  };
  const go = (i: number) => { const el = box.current; if (el) el.scrollTo({ left: i * (el.clientWidth + 12), behavior: "smooth" }); };

  const Chips = () => (
    <div className="flex shrink-0 rounded-xl bg-canvas p-0.5 text-[11px] font-bold">
      {RANGES.map((r) => <button key={r[0]} type="button" onClick={() => setRange(r)} className={cx("min-h-[28px] rounded-[10px] px-2.5 transition-colors", range[0] === r[0] ? "bg-white text-ink shadow-card" : "text-ink-mute")}>{r[1]}</button>)}
    </div>
  );

  const stat = (label: string, value: React.ReactNode) => (
    <div className="min-w-0"><p className="truncate text-[11px] text-ink-mute">{label}</p><p className="truncate text-[15px] font-bold tabular-nums">{value}</p></div>
  );

  return (
    <section aria-label={t("nav.dashboard")}>
      <div ref={box} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto">
        {/* 1. Budget */}
        <div className="min-w-full snap-center rounded-xl2 bg-navy p-4 text-white shadow-pop">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-white/65">{t("dash.total")}</p>
              <p className="mt-0.5 text-[28px] font-bold leading-tight tabular-nums"><Money n={tot.budget} animate /></p>
            </div>
            <Ring pct={pct} size={68} stroke={8}><p className="text-[15px] font-bold leading-none tabular-nums">{shownPct.toFixed(0)}<span className="text-[10px]">%</span></p></Ring>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div className="border-l-2 border-amber pl-2.5"><dt className="text-[11px] text-white/60">{t("c.used")}</dt><dd className="text-[15px] font-bold tabular-nums"><Money n={tot.spent} animate /></dd></div>
            <div className="border-l-2 border-brand pl-2.5"><dt className="text-[11px] text-white/60">{t("c.remaining")}</dt><dd className="text-[15px] font-bold tabular-nums"><Money n={tot.remaining} animate /></dd></div>
          </dl>
        </div>

        {/* 2. Daily spend */}
        <div className="card min-w-full snap-center p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink-soft">{t("dash.spend2")}</p>
              <p className="mt-0.5 text-[24px] font-bold leading-tight tabular-nums">{money(total, currency)}</p>
              <p className="text-[11px] text-ink-mute">{t("dash.avg")}: {money(total / range[2], currency)}</p>
            </div>
            <Chips />
          </div>
          <div className="mt-2">
            {rows.length === 0 ? <p className="py-6 text-center text-sm text-ink-mute">{spend.loading ? t("loading") : t("dash.nospend")}</p> : <DailyBars rows={rows} currency={currency} compact hideTotal />}
          </div>
        </div>

        {/* 3. Results */}
        <div className="card min-w-full snap-center p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-ink-soft">{t("dash.perf")}</p>
            <Chips />
          </div>
          <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-4">
            {stat(t("r.spend"), money(n("spend"), currency))}
            {stat(t("d.reach"), n("reach").toLocaleString())}
            {stat(t("d.impr"), n("impressions").toLocaleString())}
            {stat(t("d.clicks"), n("clicks").toLocaleString())}
            {stat(t("d.ctr"), `${n("ctr").toFixed(2)}%`)}
            {stat(t("d.cpc"), money(n("cpc"), currency))}
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex justify-center gap-1.5">
        {[t("dash.slide1"), t("dash.slide2"), t("dash.slide3")].map((l, i) => (
          <button key={i} type="button" aria-label={l} onClick={() => go(i)} className="grid h-5 place-items-center px-0.5"><span className={cx("block h-1.5 rounded-full transition-all duration-200", idx === i ? "w-5 bg-azure" : "w-1.5 bg-line")} /></button>
        ))}
      </div>
    </section>
  );
}
