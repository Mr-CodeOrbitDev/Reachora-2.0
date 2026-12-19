"use client";
import { useI18n } from "@/lib/i18n";
import { mailLink, shareText, waLink } from "@/lib/share";
import { useUndo } from "@/components/Undo";
import { Icon } from "@/components/ui";

// Send a summary to a client: WhatsApp, the phone's share sheet (or copy), email, and print / save as PDF.
export default function ShareBar({ text, subject, onPrint }: { text: string; subject: string; onPrint?: () => void }) {
  const { t } = useI18n();
  const toast = useUndo();
  const share = async () => { const r = await shareText(text); toast(r === "copied" ? t("bk.copied") : r === "failed" ? t("bk.copyfail") : t("sh.shared"), undefined, r === "failed"); };
  return (
    <div className="no-print flex flex-wrap gap-2">
      <a href={waLink(text)} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost"><Icon n="comment" size={16} />WhatsApp</a>
      <button type="button" className="btn btn-sm btn-ghost" onClick={share}><Icon n="share" size={16} />{t("sh.share")}</button>
      <a href={mailLink(subject, text)} className="btn btn-sm btn-ghost"><Icon n="send" size={16} />{t("sh.email")}</a>
      {onPrint && <button type="button" className="btn btn-sm btn-ghost" onClick={onPrint}><Icon n="printer" size={16} />{t("sh.pdf")}</button>}
    </div>
  );
}
