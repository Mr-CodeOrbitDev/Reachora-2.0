"use client";
import { useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

// Page features (posting, replying to comments, messages) need extra Facebook permissions. This offers a one-tap way to grant them.
export default function PermBanner() {
  const { t } = useI18n();
  const perms = useApi("/api/meta/permissions");
  const granted: string[] = perms.data?.granted || [];
  if (!perms.data) return null;
  const missing = ["pages_manage_posts", "pages_manage_engagement", "pages_messaging"].filter((p) => !granted.includes(p));
  if (!missing.length) return null;
  return (
    <div className="alert-warn space-y-2.5">
      <p className="font-semibold">{t("perm.title")}</p>
      <p className="text-xs leading-relaxed">{t("perm.body")}</p>
      <a href="/api/auth/meta/login?scope=full" className="btn btn-sm btn-ghost">{t("perm.btn")}</a>
    </div>
  );
}
