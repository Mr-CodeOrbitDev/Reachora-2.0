"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Icon, Switch } from "@/components/ui";
import { askNotif, notify, notifStatus, type Perm } from "@/lib/notify";

// Settings card: shows whether phone notifications are allowed, lets the person turn them on, choose what to receive, and send a test.
export default function NotifySettings({ isOn, flip }: { isOn: (k: string) => boolean; flip: (k: string) => void }) {
  const { t } = useI18n();
  const [st, setSt] = useState<Perm | "">("");
  const [sent, setSent] = useState(false);
  useEffect(() => { notifStatus().then(setSt); }, []);
  const enable = async () => setSt(await askNotif());
  const test = async () => { const ok = await notify({ key: `test:${Date.now()}`, title: "Reachora", body: t("n.testbody"), href: "/settings", channel: "alerts" }); setSent(ok); setTimeout(() => setSent(false), 2500); };
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold">{t("n.status")}</h2>
        {st && st !== "unsupported" && <span className={`chip ${st === "granted" ? "bg-ok/10 text-[#067647]" : "bg-amber/10 text-[#b54708]"}`}>{st === "granted" ? t("n.on") : st === "denied" ? t("n.blocked") : t("n.off")}</span>}
      </div>
      {st === "unsupported" && <p className="mt-2 text-sm text-ink-soft">{t("n.unsupported")}</p>}
      {st === "prompt" && <button className="btn btn-primary mt-3 w-full" onClick={enable}><Icon n="bell" size={18} />{t("n.allow")}</button>}
      {st === "denied" && <p className="alert-warn mt-3">{t("n.denied.sub")}</p>}
      {st === "granted" && (
        <>
          <div className="mt-2 divide-y divide-line">
            <div className="py-2.5"><Switch checked={isOn("n_msgs")} onChange={() => flip("n_msgs")} label={t("n.msgs")} /></div>
            <div className="py-2.5"><Switch checked={isOn("n_alerts")} onChange={() => flip("n_alerts")} label={t("n.alerts")} /></div>
          </div>
          <button className="btn btn-ghost btn-sm mt-3" onClick={test}><Icon n={sent ? "check" : "bell"} size={16} />{t("n.test")}</button>
        </>
      )}
      <p className="mt-3 text-xs text-ink-mute">{t("n.note")}</p>
    </section>
  );
}
