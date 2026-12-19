"use client";
import type { Template } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

// How the greeting and question buttons will look to the person who taps your ad.
export default function FlowPreview({ tpl }: { tpl: Pick<Template, "greeting" | "items" | "prefill"> }) {
  const { t } = useI18n();
  const items = tpl.items.filter((i) => i.q.trim()).slice(0, 4);
  return (
    <div className="space-y-2 rounded-2xl bg-canvas p-3.5">
      <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-sm shadow-card">{tpl.greeting.trim() || t("tp.defgreet")}</div>
      <div className="flex flex-wrap gap-2 pt-1">
        {items.map((i, k) => <span key={k} className="rounded-full border border-azure/40 bg-white px-3 py-1.5 text-xs font-semibold text-azure">{i.q}</span>)}
      </div>
      {tpl.prefill.trim() && <p className="text-[11px] text-ink-mute">{t("tp.prefillis")}: <span className="font-semibold text-ink-soft">{tpl.prefill}</span></p>}
    </div>
  );
}
