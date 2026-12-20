"use client";
import { useEffect, useState } from "react";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { startLogin } from "@/lib/nativeLogin";

// Used inside the Android app: shows only the logo and opens Facebook's own login page in the phone's browser.
function View() {
  const { t } = useI18n();
  const [ready, setReady] = useState(false);
  const options = () => {
    const p = new URLSearchParams(window.location.search);
    ["web", "app", "challenge"].forEach((k) => p.delete(k));
    return p.toString();
  };
  useEffect(() => {
    startLogin(options());
    const id = setTimeout(() => setReady(true), 2500);
    return () => clearTimeout(id);
  }, []);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white">
      <img src="/logo.png" alt="Reachora" className="h-24 w-24 rounded-3xl" />
      {!ready
        ? <div className="mt-10 h-8 w-8 animate-spin rounded-full border-[3px] border-white/20 border-t-brand" />
        : <button type="button" onClick={() => startLogin(options())} className="btn btn-primary mt-10 w-full max-w-sm">{t("h.connect")}</button>}
    </main>
  );
}
export default function LoginPage() { return <I18nProvider><View /></I18nProvider>; }
