"use client";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import { KEYS, useLocal } from "@/lib/store";
import ShareBar from "@/components/ShareBar";
import { Icon } from "@/components/ui";

// Yesterday at a glance (and the week, if switched on), with a one-tap way to send it to someone.
export default function DailySummary() {
  const { account, currency, accounts } = useAccount();
  const { t } = useI18n();
  const [prefs] = useLocal<Record<string, boolean>>("reachora_prefs", {});
  const { data } = useApi(account ? `/api/meta/insights?account=${account}&preset=last_7d&daily=1` : null);
  const rows = ((data?.data || []) as any[]).slice().sort((a: any, b: any) => String(a.date_start).localeCompare(String(b.date_start)));
  if (prefs.daily === false || rows.length === 0) return null;
  const last = rows[rows.length - 1], prev = rows[rows.length - 2];
  const spend = Number(last.spend || 0), before = prev ? Number(prev.spend || 0) : 0;
  const diff = before > 0 ? ((spend - before) / before) * 100 : null;
  const week = rows.reduce((s: number, r: any) => s + Number(r.spend || 0), 0);
  const weekClicks = rows.reduce((s: number, r: any) => s + Number(r.clicks || 0), 0);
  const name = accounts.find((a) => a.id === account)?.name || "";
  const text = `${name}\n${t("ds.title")} (${last.date_start}): ${money(spend, currency)}, ${Number(last.clicks || 0)} ${t("d.clicks")}${prefs.weekly !== false ? `\n${t("ds.week")}: ${money(week, currency)}, ${weekClicks} ${t("d.clicks")}` : ""}`;
  return (
    <section className="card space-y-3 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-sm font-bold"><Icon n="calendar" size={18} className="text-azure" />{t("ds.title")} <span className="text-xs font-medium text-ink-mute">{last.date_start}</span></h2>
        {diff !== null && <span className={`chip ${diff > 0 ? "bg-amber/15 text-[#b54708]" : "bg-ok/10 text-[#067647]"}`}>{diff > 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(0)}%</span>}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><p className="text-[11px] text-ink-mute">{t("r.spend")}</p><p className="font-bold tabular-nums">{money(spend, currency)}</p></div>
        <div><p className="text-[11px] text-ink-mute">{t("d.clicks")}</p><p className="font-bold tabular-nums">{Number(last.clicks || 0).toLocaleString()}</p></div>
        <div><p className="text-[11px] text-ink-mute">{t("ds.week")}</p><p className="font-bold tabular-nums">{money(week, currency)}</p></div>
      </div>
      <ShareBar text={text} subject={`${name} — ${t("ds.title")}`} />
    </section>
  );
}
