"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Icon, Sheet } from "@/components/ui";

// Shows backup text you can copy or save, and lets you paste or pick a file to restore from.
export default function BackupSheet({ open, onClose, title, getText, onRestore, filename }: { open: boolean; onClose: () => void; title: string; getText: () => string; onRestore: (text: string) => string; filename: string }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [msg, setMsg] = useState(""); const [bad, setBad] = useState(false);
  useEffect(() => { if (open) { setText(getText()); setMsg(""); setBad(false); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const say = (m: string, b = false) => { setMsg(m); setBad(b); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); say(t("bk.copied")); } catch { say(t("bk.copyfail"), true); } };
  const download = () => {
    try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = filename; a.click(); say(t("bk.saved")); }
    catch { say(t("bk.copyfail"), true); }
  };
  const restore = () => { try { say(onRestore(text)); } catch (e: any) { say(e.message || t("bk.invalid"), true); } };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="space-y-3 px-2 pb-2 pt-1">
        <p className="text-xs leading-relaxed text-ink-soft">{t("bk.help")}</p>
        <textarea className="field font-mono !text-xs" rows={8} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div className="grid grid-cols-2 gap-2.5">
          <button className="btn btn-sm btn-ghost" onClick={copy}><Icon n="copy" size={16} />{t("bk.copy")}</button>
          <button className="btn btn-sm btn-ghost" onClick={download}><Icon n="download" size={16} />{t("bk.download")}</button>
          <label className="btn btn-sm btn-ghost cursor-pointer"><Icon n="upload" size={16} />{t("bk.file")}<input type="file" accept=".json,.txt,application/json,text/plain" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { setText(await f.text()); say(""); } e.target.value = ""; }} /></label>
          <button className="btn btn-sm btn-primary" onClick={restore}><Icon n="restore" size={16} />{t("bk.restore")}</button>
        </div>
        {msg && <p className={bad ? "alert-bad" : "alert-ok"}>{msg}</p>}
      </div>
    </Sheet>
  );
}
