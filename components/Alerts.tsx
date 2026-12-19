"use client";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Row } from "@/components/CampaignCards";
// In-app alerts: budget nearly used, ads with review problems, inactive ad account.
export default function Alerts({ campaigns }: { campaigns: Row[] }) {
  const { t } = useI18n();
  const { account, accounts } = useAccount();
  const ads = useApi(account ? `/api/meta/ads?account=${account}` : null);
  const items: { tone: "red" | "amber"; text: string }[] = [];
  const acc = accounts.find((a) => a.id === account);
  if (acc && acc.account_status !== undefined && acc.account_status !== 1) items.push({ tone: "red", text: t("a.account") });
  campaigns.forEach((c) => {
    if (c.budget <= 0) return;
    const p = (c.spent / c.budget) * 100;
    if (p >= 100) items.push({ tone: "red", text: `${t("a.done")}: ${c.name}` });
    else if (p >= 80) items.push({ tone: "amber", text: `${t("a.budget")}: ${c.name} (${p.toFixed(0)}%)` });
  });
  ((ads.data?.data || []) as any[]).filter((a: any) => ["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status)).forEach((a: any) => items.push({ tone: "red", text: `${t("a.rejected")}: ${a.name}` }));
  if (!items.length) return null;
  return (
    <section className="space-y-2 rounded-xl border bg-white p-4">
      <h2 className="text-sm font-semibold">{t("a.title")} ({items.length})</h2>
      {items.slice(0, 6).map((i, k) => <p key={k} className={`rounded-lg px-3 py-2 text-sm ${i.tone === "red" ? "bg-red-50 text-red-700" : "bg-amber/10 text-amber"}`}>{i.text}</p>)}
    </section>
  );
}
