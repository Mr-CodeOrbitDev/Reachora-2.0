"use client";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Icon, PageHead, StatusChip } from "@/components/ui";

export default function Support() {
  const { account } = useAccount();
  const { t } = useI18n();
  const { data, error } = useApi(account ? `/api/meta/ads?account=${account}` : null);
  const bad: any[] = (data?.data || []).filter((a: any) => ["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status));
  return (
    <>
      <PageHead title={t("sp.title")} sub={t("sp.sub")} />
      {error && <p className="alert-bad">{error}</p>}
      <section className="card space-y-3 p-5">
        <h2 className="text-base font-bold">{t("sp.issues")}</h2>
        {bad.length === 0 && <p className="alert-ok">{t("sp.none")}</p>}
        {bad.map((a) => (
          <div key={a.id} className="rounded-ctl border border-line p-3.5">
            <div className="flex items-start justify-between gap-3"><p className="min-w-0 break-words text-sm font-semibold">{a.name}</p><StatusChip status={a.effective_status} /></div>
            {Object.values(a.ad_review_feedback?.global || {}).map((v: any, i) => <p key={i} className="mt-2 text-sm text-ink-soft">{String(v)}</p>)}
          </div>
        ))}
        <a className="btn btn-ghost btn-sm" href="https://www.facebook.com/business/help" target="_blank" rel="noreferrer">{t("sp.appeal")}<Icon n="external" size={15} /></a>
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-bold">{t("sp.faq")}</h2>
        {[1, 2, 3, 4].map((n) => (
          <details key={n} className="card group p-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-semibold"><span>{t("q" + n)}</span><Icon n="chevron-down" size={18} className="shrink-0 text-ink-mute transition-transform duration-200 group-open:rotate-180" /></summary>
            <p className="mt-3 animate-rise text-sm leading-relaxed text-ink-soft">{t("a" + n)}</p>
          </details>
        ))}
      </section>
    </>
  );
}
