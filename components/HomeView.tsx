"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { startLogin } from "@/lib/nativeLogin";

// Not signed in: only the logo is shown, and Facebook's own login page opens straight away.
// The button appears if sign-in does not start, after an error, or after logging out.
function View({ error, auto, signedIn }: { error?: string; auto: boolean; signedIn: boolean }) {
  const { t } = useI18n();
  const [ready, setReady] = useState(!auto);
  useEffect(() => {
    // Nothing saved from a previous person's session should be shown to the next one.
    if (!signedIn) { try { Object.keys(sessionStorage).forEach((k) => { if (k.startsWith("rc:")) sessionStorage.removeItem(k); }); } catch {} }
    if (!auto) return;
    startLogin();
    const id = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(id);
  }, [auto, signedIn]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
      <img src="/logo.png" alt="Reachora" className="h-24 w-24 rounded-3xl" />
      {!ready ? <div className="mt-10 h-8 w-8 animate-spin rounded-full border-[3px] border-white/20 border-t-brand" /> : (
        <div className="mt-10 flex w-full max-w-sm flex-col gap-3">
          {error && <p className="rounded-ctl border border-bad/40 bg-bad/15 px-4 py-3 text-center text-sm text-red-100">{t("h.fail")}</p>}
          <button type="button" onClick={() => startLogin()} className="btn btn-primary w-full">{t("h.connect")}</button>
          {signedIn && <Link href="/dashboard" className="btn w-full border border-white/20 text-white hover:bg-white/5">{t("h.open")}</Link>}
        </div>
      )}
      <div className="mt-12 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-white/50">
        <Link href="/privacy" className="min-h-[32px]">{t("privacy")}</Link><Link href="/terms" className="min-h-[32px]">{t("terms")}</Link><Link href="/data-deletion" className="min-h-[32px]">{t("deletion")}</Link>
      </div>
    </main>
  );
}
export default function HomeView({ error, auto, signedIn }: { error?: string; auto: boolean; signedIn: boolean }) { return <I18nProvider><View error={error} auto={auto} signedIn={signedIn} /></I18nProvider>; }
