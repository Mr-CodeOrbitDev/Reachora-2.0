"use client";
import Link from "next/link";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { KEYS, useLocal, type Template } from "@/lib/store";
import { Icon, Sheet } from "@/components/ui";

// A button that lets you drop one of your saved replies into a text box.
export default function SavedReplies({ onPick }: { onPick: (text: string) => void }) {
  const { t } = useI18n();
  const [list] = useLocal<Template[]>(KEYS.templates, []);
  const [open, setOpen] = useState(false);
  const replies = list.filter((x) => x.kind === "reply" && x.text.trim());
  return (
    <>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpen(true)}><Icon n="message" size={16} />{t("tp.insert")}</button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("tp.saved")}>
        <ul className="space-y-1 py-1">
          {replies.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-mute">{t("tp.noreplies")}</li>}
          {replies.map((r) => (
            <li key={r.id}><button type="button" onClick={() => { onPick(r.text); setOpen(false); }} className="w-full rounded-ctl px-3 py-3 text-left transition-colors hover:bg-canvas"><span className="block text-sm font-semibold">{r.name}</span><span className="mt-0.5 line-clamp-2 block break-words text-xs text-ink-soft">{r.text}</span></button></li>
          ))}
        </ul>
        <div className="px-2 pb-2"><Link href="/templates" className="btn btn-ghost btn-sm w-full">{t("tp.manage")}</Link></div>
      </Sheet>
    </>
  );
}
