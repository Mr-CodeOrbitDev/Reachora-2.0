"use client";
import { useState } from "react";
import { cx } from "@/lib/api";

// Simple vertical bars with labels. Tap a bar to read its value. The tallest bar is highlighted.
export default function MiniBars({ items, format, labelEvery = 1, height = 120 }: { items: { label: string; value: number }[]; format: (n: number) => string; labelEvery?: number; height?: number }) {
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(0.0001, ...items.map((i) => i.value));
  const best = items.findIndex((i) => i.value === max && max > 0.0001);
  const cur = sel !== null ? items[sel] : best >= 0 ? items[best] : null;
  return (
    <div>
      <p className="mb-2 min-h-[20px] text-sm font-semibold text-ink-soft">{cur ? `${cur.label} · ${format(cur.value)}` : ""}</p>
      <div className="flex items-end gap-[3px]" style={{ height }}>
        {items.map((it, i) => (
          <button key={i} type="button" aria-label={`${it.label}: ${format(it.value)}`} onClick={() => setSel(sel === i ? null : i)} className="flex h-full min-w-[4px] flex-1 items-end">
            <span className={cx("bar-grow block w-full rounded-t-md transition-colors", i === (sel ?? best) ? "bg-gradient-to-t from-azure to-brand" : "bg-line")} style={{ height: `${Math.max(3, (it.value / max) * 100)}%`, animationDelay: `${i * 14}ms` }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex gap-[3px] text-[10px] font-medium text-ink-mute">
        {items.map((it, i) => <span key={i} className="min-w-[4px] flex-1 text-center">{i % labelEvery === 0 ? it.label : ""}</span>)}
      </div>
    </div>
  );
}
