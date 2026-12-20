"use client";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

/* ---------- Icons (24px grid, 1.9 stroke) ---------- */
const P: Record<string, string> = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  campaigns: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  boost: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  audiences: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  creatives: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  reports: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  billing: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  settings: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
  support: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  more: '<circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/><circle cx="5" cy="12" r="1.2"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  play: '<path d="M6 3 20 12 6 21V3z"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  backspace: '<path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6"/><path d="m12 9 6 6"/>',
  restore: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  pages: '<rect width="18" height="7" x="3" y="3" rx="1"/><rect width="9" height="7" x="3" y="14" rx="1"/><rect width="5" height="7" x="16" y="14" rx="1"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  comment: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98"/><path d="m15.41 6.51-6.82 3.98"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  video: '<path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  note: '<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"/><path d="M15 3v6h6"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  thumb: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
};
export function Icon({ n, size = 20, className }: { n: string; size?: number; className?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" dangerouslySetInnerHTML={{ __html: P[n] || "" }} />;
}

/* ---------- Page header ---------- */
export function PageHead({ title, sub, action, back }: { title: string; sub?: string; action?: React.ReactNode; back?: React.ReactNode }) {
  return (
    <header className="space-y-2">
      {back}
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0"><h1 className="text-[26px] font-bold leading-tight md:text-[30px]">{title}</h1>{sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}</div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}

/* ---------- Form pieces ---------- */
export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return <label className={cx("block", className)}><span className="label">{label}</span>{children}{hint && <span className="hint block">{hint}</span>}</label>;
}
export function FormSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return <section className="card space-y-5 p-5">{title && <h2 className="text-base font-bold">{title}</h2>}{children}</section>;
}
export function Switch({ checked, onChange, label, hint, tone = "azure" }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; tone?: "azure" | "amber" }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 py-1 text-left">
      <span className="min-w-0"><span className="block text-[15px] font-medium leading-snug">{label}</span>{hint && <span className="mt-0.5 block text-xs text-ink-mute">{hint}</span>}</span>
      <span className={cx("relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200", checked ? (tone === "amber" ? "bg-amber" : "bg-azure") : "bg-line")}>
        <span className={cx("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-200", checked ? "left-6" : "left-1")} />
      </span>
    </button>
  );
}
export function Segmented({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="grid rounded-ctl bg-canvas p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map(([v, l]) => <button key={v} type="button" onClick={() => onChange(v)} className={cx("min-h-[42px] rounded-xl px-3 text-sm font-semibold transition-all duration-200", value === v ? "bg-white text-ink shadow-card" : "text-ink-soft")}>{l}</button>)}
    </div>
  );
}

/* ---------- Bottom sheet + picker ---------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    const o = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = o; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center md:items-center">
      <div className="absolute inset-0 animate-fade bg-navy/55 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative z-10 flex max-h-[82vh] w-full animate-sheet flex-col rounded-t-[28px] bg-white shadow-pop md:max-w-md md:rounded-[28px]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-line md:hidden" />
        <div className="flex items-center justify-between px-5 pb-2 pt-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-ink-soft"><Icon n="x" size={18} /></button>
        </div>
        <div className="overflow-y-auto px-3 pb-[max(1rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
export type Opt = { value: string; label: string; sub?: string };
export function Picker({ value, onChange, options, placeholder, title }: { value: string; onChange: (v: string) => void; options: Opt[]; placeholder: string; title: string }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.value === value);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="field flex items-center justify-between gap-3 text-left">
        <span className={cx("min-w-0 truncate", !cur && "text-ink-mute")}>{cur ? cur.label : placeholder}</span>
        <Icon n="chevron-down" size={18} className="shrink-0 text-ink-mute" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title}>
        <ul className="space-y-1 py-1">
          {options.map((o) => (
            <li key={o.value}>
              <button type="button" onClick={() => { onChange(o.value); setOpen(false); }} className={cx("flex w-full items-center gap-3 rounded-ctl px-3 py-3.5 text-left transition-colors", o.value === value ? "bg-azure/10" : "hover:bg-canvas")}>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{o.label}</span>{o.sub && <span className="block truncate text-xs text-ink-mute">{o.sub}</span>}</span>
                {o.value === value && <Icon n="check" size={20} className="check-pop text-azure" />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}

/* ---------- Progress, numbers, status ---------- */
export function Steps({ items, current }: { items: string[]; current: number }) {
  return (
    <ol className="flex items-start">
      {items.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center gap-1.5 text-center">
          <div className="flex w-full items-center">
            <span className={cx("h-0.5 flex-1 transition-colors duration-300", i === 0 ? "opacity-0" : i <= current ? "bg-azure" : "bg-line")} />
            <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold transition-all duration-300", i < current ? "bg-azure text-white" : i === current ? "bg-navy text-white ring-4 ring-azure/20" : "bg-line text-ink-mute")}>{i < current ? <Icon n="check" size={16} /> : i + 1}</span>
            <span className={cx("h-0.5 flex-1 transition-colors duration-300", i === items.length - 1 ? "opacity-0" : i < current ? "bg-azure" : "bg-line")} />
          </div>
          <span className={cx("text-xs font-semibold", i === current ? "text-ink" : "text-ink-mute")}>{s}</span>
        </li>
      ))}
    </ol>
  );
}
export function useCountUp(target: number, on = true, ms = 900) {
  const [v, setV] = useState(on ? 0 : target);
  const from = useRef(on ? 0 : target);
  useEffect(() => {
    if (!on || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const start = performance.now(); const a = from.current; let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / ms); const e = 1 - Math.pow(1 - p, 3);
      const cur = a + (target - a) * e; setV(cur); from.current = cur;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, on, ms]);
  return v;
}
export function Ring({ pct, size = 132, stroke = 12, children }: { pct: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs><linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#1d8ef5" /><stop offset="100%" stopColor="#18d4f5" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth={stroke} />
        <circle key={Math.round(p)} cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#ringg)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} className="ring-draw" style={{ ["--ring-full" as any]: c }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
export function statusTone(status: string): "ok" | "bad" | "warn" | "pause" | "idle" {
  if (status === "ACTIVE") return "ok";
  if (["DISAPPROVED", "WITH_ISSUES"].includes(status)) return "bad";
  if (["IN_PROCESS", "PENDING_REVIEW"].includes(status)) return "warn";
  if (["PAUSED", "CAMPAIGN_PAUSED", "ADSET_PAUSED"].includes(status)) return "pause";
  return "idle";
}
export function StatusChip({ status }: { status: string }) {
  const { t } = useI18n();
  const tone = statusTone(status);
  const bg = { ok: "bg-ok/10 text-[#067647]", bad: "bg-bad/10 text-[#b42318]", warn: "bg-azure/10 text-azure", pause: "bg-amber/15 text-[#b54708]", idle: "bg-canvas text-ink-soft" }[tone];
  const dot = { ok: "animate-dot bg-ok", bad: "bg-bad", warn: "bg-azure", pause: "bg-amber", idle: "bg-ink-mute" }[tone];
  const label = t("st." + status);
  return <span className={cx("chip", bg)}><span className={cx("h-1.5 w-1.5 rounded-full", dot)} />{label.startsWith("st.") ? status : label}</span>;
}
export function Empty({ icon, text, action }: { icon: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl2 border border-dashed border-line bg-white/60 px-6 py-10 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-azure/10 text-azure"><Icon n={icon} size={22} /></span>
      <p className="max-w-xs text-sm text-ink-soft">{text}</p>
      {action}
    </div>
  );
}
export function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: "azure" | "amber" | "ok" }) {
  const c = tone === "amber" ? "text-[#b54708]" : tone === "ok" ? "text-[#067647]" : tone === "azure" ? "text-azure" : "text-ink";
  return <div className="card p-4"><p className="text-xs font-semibold text-ink-soft">{label}</p><p className={cx("mt-1.5 text-xl font-bold tabular-nums", c)}>{value}</p></div>;
}
