"use client";
import { useI18n } from "@/lib/i18n";

// Shows an error. If it looks like a missing permission, it also offers a one-tap way to grant it.
export default function ErrorBox({ error }: { error?: string }) {
  const { t } = useI18n();
  if (!error) return null;
  const perm = /\(#(200|10|283|3)\)|permission|pages_manage|pages_messaging|pages_read_user_content|not authorized|not authorised/i.test(error);
  return (
    <div className="alert-bad space-y-2.5">
      <p className="break-words">{error}</p>
      {perm && (<><p className="text-xs">{t("err.perm")}</p><a href="/api/auth/meta/login?scope=full" className="btn btn-sm btn-ghost">{t("err.reconnect")}</a></>)}
    </div>
  );
}
