"use client";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { Icon } from "@/components/ui";
import type { Row } from "@/components/CampaignCards";

// In-app alerts: budget nearly used, ads with review problems, a low spending limit, an inactive ad account. Every alert opens the place where you can fix it.
export default function Alerts({ campaigns }: { campaigns: Row[] }) {
  const { t } = useI18n();
  const { account, accounts } = useAccount();
  const [prefs] = useLocal<Record<string, boolean>>("reachora_prefs", {});
  const ads = useApi(account ? `/api/meta/ads?account=${account}` : null);
  const bill = useApi(account ? `/api/meta/billing?account=${account}` : null);
  const items: { tone: "red" | "amber"; text: string; href: string }[] = [];
  const acc = accounts.find((a) => a.id === account);
  if (acc && acc.account_status !== undefined && acc.account_status !== 1) items.push({ tone: "red", text: t("a.account"), href: "/billing" });
  if (prefs.low_balance !== false) {
    const cap = Number(bill.data?.spend_cap || 0), spent = Number(bill.data?.amount_spent || 0);
    if (cap > 0 && (cap - spent) / cap < 0.1) items.push({ tone: "amber", text: t("a.limit"), href: "/billing" });
  }
  campaigns.forEach((c) => {
    if (c.budget <= 0 || c.status === "ARCHIVED") return;
    const p = (c.spent / c.budget) * 100;
    if (p >= 100) items.push({ tone: "red", text: `${t("a.done")}: ${c.name}`, href: `/campaigns/${c.id}` });
    else if (p >= 80) items.push({ tone: "amber", text: `${t("a.budget")}: ${c.name} (${p.toFixed(0)}%)`, href: `/campaigns/${c.id}` });
  });
  if (prefs.ad_status !== false) ((ads.data?.data || []) as any[]).filter((a: any) => ["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status)).forEach((a: any) => items.push({ tone: "red", text: `${t("a.rejected")}: ${a.name}`, href: "/support" }));
  if (!items.length) return null;
  return (
    <section className="card space-y-2.5 p-4">
      <h2 className="flex items-center gap-2 text-sm font-bold"><Icon n="alert" size={18} className="text-amber" />{t("a.title")} <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-soft">{items.length}</span></h2>
      {items.slice(0, 6).map((i, k) => (
        <Link key={k} href={i.href} className={`${i.tone === "red" ? "alert-bad" : "alert-warn"} flex items-center justify-between gap-3 transition-opacity active:opacity-70`}><span className="min-w-0 break-words">{i.text}</span><Icon n="chevron-right" size={16} className="shrink-0" /></Link>
      ))}
    </section>
  );
}
