"use client";
import { useState } from "react";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";

const short = (d: string) => (d && d.length >= 10 ? `${d.slice(8, 10)}/${d.slice(5, 7)}` : d);
const num = (v: number) => (v >= 100 ? String(Math.round(v)) : v.toFixed(v >= 10 ? 1 : 2).replace(/\.?0+$/, ""));

// Reusable daily bar chart. Tap or hover a bar to read that day.
// compact = a shorter chart for the dashboard slider. With 8 bars or fewer, each bar shows its value on top.
export function DailyBars({ rows, currency, compact = false, hideTotal = false }: { rows: { date: string; value: number }[]; currency: string; compact?: boolean; hideTotal?: boolean }) {
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(0.0001, ...rows.map((r) => r.value));
  const total = rows.reduce((s, r) => s + r.value, 0);
  const shown = sel !== null ? rows[sel] : null;
  const labels = rows.length > 8 ? false : true;
  const mid = rows.length > 2 ? rows[Math.floor(rows.length / 2)] : null;
  return (
    <div>
      {!hideTotal && (
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <p className="text-2xl font-bold tabular-nums">{money(shown ? shown.value : total, currency)}</p>
          <p className="text-xs font-medium text-ink-mute">{shown ? shown.date : `${rows[0]?.date} – ${rows[rows.length - 1]?.date}`}</p>
        </div>
      )}
      <div className={`flex items-end gap-[3px] ${compact ? "h-24" : "h-40"} ${labels ? "pt-4" : ""}`} onMouseLeave={() => setSel(null)}>
        {rows.map((r, i) => (
          <button key={r.date} type="button" aria-label={`${r.date}: ${money(r.value, currency)}`} onClick={() => setSel(sel === i ? null : i)} onMouseEnter={() => setSel(i)} className="group flex h-full min-w-[4px] flex-1 flex-col items-center justify-end">
            {labels && <span className={`mb-0.5 text-[9px] font-semibold tabular-nums ${sel === i ? "text-azure" : "text-ink-mute"}`}>{num(r.value)}</span>}
            <span className={`bar-grow block w-full rounded-t-md transition-colors duration-150 ${sel === null || sel === i ? "bg-gradient-to-t from-azure to-brand" : "bg-line"}`} style={{ height: `${Math.max(3, (r.value / max) * 100)}%`, animationDelay: `${Math.min(i, 40) * 18}ms` }} />
          </button>
        ))}
      </div>
      {rows.length > 0 && (
        <div className="mt-1.5 flex justify-between text-[10px] font-medium text-ink-mute">
          <span>{short(rows[0].date)}</span>{mid && rows.length > 8 && <span>{short(mid.date)}</span>}<span>{short(rows[rows.length - 1].date)}</span>
        </div>
      )}
    </div>
  );
}

export default function SpendChart({ account, currency }: { account: string; currency: string }) {
  const { t } = useI18n();
  const { data } = useApi(account ? `/api/meta/insights?account=${account}&preset=last_30d&daily=1` : null);
  const rows = ((data?.data || []) as any[]).map((r) => ({ date: String(r.date_start), value: Number(r.spend) }));
  return (
    <section className="card p-5">
      <h2 className="mb-3 text-base font-bold">{t("dash.spend")}</h2>
      {rows.length === 0 ? <p className="py-6 text-center text-sm text-ink-mute">{t("dash.nospend")}</p> : <DailyBars rows={rows} currency={currency} />}
    </section>
  );
}
