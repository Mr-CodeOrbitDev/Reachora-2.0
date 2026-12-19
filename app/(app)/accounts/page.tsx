"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import { Empty, Icon, PageHead } from "@/components/ui";

// All ad accounts side by side. Tap one to switch to it.
export default function Accounts() {
  const { accounts, account, pick } = useAccount();
  const { t } = useI18n();
  const byCur = accounts.reduce<Record<string, number>>((m, a) => { m[a.currency] = (m[a.currency] || 0) + Number((a as any).amount_spent || 0) / 100; return m; }, {});
  const status = (s?: number) => (s === undefined || s === 1 ? ["ac.active", "bg-ok/10 text-[#067647]"] : s === 2 ? ["ac.disabled", "bg-bad/10 text-[#b42318]"] : s === 3 ? ["ac.unsettled", "bg-amber/15 text-[#b54708]"] : ["ac.other", "bg-canvas text-ink-soft"]);
  return (
    <>
      <PageHead title={t("ac.title")} sub={t("ac.sub")} />
      {accounts.length === 0 && <Empty icon="wallet" text={t("acc.none")} />}
      {accounts.length > 0 && (
        <section className="stagger grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="card p-4"><p className="text-xs font-semibold text-ink-soft">{t("ac.count")}</p><p className="mt-1.5 text-xl font-bold">{accounts.length}</p></div>
          {Object.entries(byCur).map(([c, v]) => <div key={c} className="card p-4"><p className="text-xs font-semibold text-ink-soft">{t("ac.spentall")} ({c})</p><p className="mt-1.5 text-xl font-bold tabular-nums">{money(v, c)}</p></div>)}
        </section>
      )}
      <div className="stagger grid gap-3 md:grid-cols-2">
        {accounts.map((a) => {
          const [k, cls] = status(a.account_status);
          const on = a.id === account;
          return (
            <article key={a.id} className={cx("card space-y-3 p-4", on && "ring-2 ring-azure/30")}>
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-brand">{a.name.trim().charAt(0).toUpperCase()}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-[15px] font-bold">{a.name}</p><p className="truncate text-xs text-ink-mute">{a.id}</p></div>
                <span className={cx("chip", cls)}>{t(k)}</span>
              </div>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-[11px] text-ink-soft">{t("bl.spent")}</dt><dd className="font-bold tabular-nums">{money(Number((a as any).amount_spent || 0) / 100, a.currency)}</dd></div>
                <div><dt className="text-[11px] text-ink-soft">{t("bl.due")}</dt><dd className="font-bold tabular-nums">{money(Number((a as any).balance || 0) / 100, a.currency)}</dd></div>
              </dl>
              <div className="flex gap-2">
                {on ? <span className="btn btn-sm btn-ghost flex-1 !text-azure"><Icon n="check" size={16} />{t("ac.current")}</span> : <button className="btn btn-sm btn-primary flex-1" onClick={() => pick(a.id)}>{t("ac.switch")}</button>}
                {on && <Link href="/dashboard" className="btn btn-sm btn-ghost flex-1">{t("nav.dashboard")}</Link>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
