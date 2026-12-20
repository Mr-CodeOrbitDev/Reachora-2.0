"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/lib/api";
import { Icon } from "@/components/ui";
import { startLogin } from "@/lib/nativeLogin";

type Fb = { id: string; name: string };
const TXT: Record<string, [string, string]> = {
  "fb.title": ["Facebook IDs", "Facebook আইডি"], "fb.switch": ["Switch Facebook ID", "Facebook আইডি পাল্টান"], "fb.active": ["Active now", "এখন ব্যবহার হচ্ছে"], "fb.tapswitch": ["Tap to switch", "ট্যাপ করে পাল্টান"],
  "fb.add": ["Add another Facebook ID", "আরেকটি Facebook আইডি যোগ করুন"], "fb.remove": ["Remove this ID", "এই আইডি সরান"], "fb.removeq": ["Log out of this Facebook ID? The others stay signed in.", "এই Facebook আইডি থেকে লগ আউট করবেন? বাকিগুলো লগইন থাকবে।"],
  "fb.hint": ["To add a new ID, first log out of Facebook in your phone's browser (or use a private tab), then tap the button and log in with the other ID. Up to 5 IDs.", "নতুন আইডি যোগ করতে আগে ফোনের ব্রাউজারে Facebook থেকে লগ আউট করুন (বা প্রাইভেট ট্যাব নিন), তারপর বাটনে ট্যাপ করে অন্য আইডি দিয়ে লগইন করুন। সর্বোচ্চ ৫টি আইডি।"],
};
// Own small translator, so the shared language files stay untouched.
export const useFbT = () => { const { lang } = useI18n(); return (k: string) => (TXT[k] || [k, k])[lang === "bn" ? 1 : 0]; };

// Facebook-style account switcher: every Facebook ID that is signed in on this device, tap one to switch.
export default function FbSwitcher() {
  const t = useFbT();
  const [list, setList] = useState<Fb[]>([]);
  const [active, setActive] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/auth/meta/accounts").then((r) => r.json()).then((d) => { setList(d.accounts || []); setActive(d.active || ""); }).catch(() => {});
  }, []);
  const go = (url: string) => { setBusy(true); window.location.href = url; };
  return (
    <div className="space-y-3">
      <ul className="space-y-1">
        {list.map((a) => (
          <li key={a.id} className="flex items-center gap-1">
            <button disabled={busy} onClick={() => a.id !== active && go(`/api/auth/meta/switch?id=${encodeURIComponent(a.id)}`)} className={cx("flex min-h-[56px] min-w-0 flex-1 items-center gap-3 rounded-ctl px-3 text-left transition-colors", a.id === active ? "bg-azure/10" : "hover:bg-canvas")}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-brand">{(a.name || "?").trim().charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{a.name || a.id}</span><span className="block truncate text-xs text-ink-mute">{a.id === active ? t("fb.active") : t("fb.tapswitch")}</span></span>
              {a.id === active && <Icon n="check" size={20} className="text-azure" />}
            </button>
            <button disabled={busy} aria-label={t("fb.remove")} onClick={() => { if (confirm(t("fb.removeq"))) go(`/api/auth/meta/remove?id=${encodeURIComponent(a.id)}`); }} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-mute hover:bg-canvas"><Icon n="x" size={16} /></button>
          </li>
        ))}
        {list.length === 0 && <li className="px-3 py-4 text-center text-sm text-ink-mute">…</li>}
      </ul>
      <button disabled={busy || list.length >= 5} onClick={() => startLogin("add=1")} className="btn btn-primary btn-sm w-full">{t("fb.add")}</button>
      <p className="px-1 text-xs text-ink-soft">{t("fb.hint")}</p>
    </div>
  );
}
