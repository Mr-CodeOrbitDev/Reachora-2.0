"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { I18nProvider, useI18n } from "@/lib/i18n";

export type Acc = { id: string; name: string; currency: string; account_status?: number };
const Ctx = createContext<{ accounts: Acc[]; account: string; currency: string }>({ accounts: [], account: "", currency: "USD" });
export const useAccount = () => useContext(Ctx);

const NAV: [string, string][] = [
  ["nav.dashboard", "/dashboard"], ["nav.campaigns", "/campaigns"], ["nav.boost", "/boost"], ["nav.audiences", "/audiences"], ["nav.creatives", "/creatives"],
  ["nav.reports", "/reports"], ["nav.billing", "/billing"], ["nav.tools", "/tools"], ["nav.settings", "/settings"], ["nav.support", "/support"],
];

export default function Shell({ children }: { children: React.ReactNode }) {
  return <I18nProvider><Inner>{children}</Inner></I18nProvider>;
}

function Inner({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<Acc[]>([]);
  const [account, setAccountState] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // If the Facebook session is missing or expired, send the person to reconnect (once per two minutes, to avoid loops).
  const needLogin = (msg: string) => {
    if (!msg.includes("Not connected")) return false;
    try {
      const last = Number(sessionStorage.getItem("reachora_redir") || 0);
      if (Date.now() - last < 120000) return false;
      sessionStorage.setItem("reachora_redir", String(Date.now()));
    } catch {}
    window.location.href = "/api/auth/meta/login";
    return true;
  };

  useEffect(() => {
    fetch("/api/meta/adaccounts").then((r) => r.json()).then((d) => {
      if (d.error) { if (!needLogin(d.error)) setError(d.error); return; }
      const list: Acc[] = d.data || [];
      setAccounts(list);
      const saved = localStorage.getItem("reachora_account");
      setAccountState(list.find((a) => a.id === saved)?.id || list[0]?.id || "");
    }).catch(() => setError("No internet connection. Check your network and pull down to refresh."));
  }, []);
  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    setOnline(navigator.onLine);
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener("online", on); window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  // Pull down from the top of the page to refresh the data.
  useEffect(() => {
    let y0 = 0, pulling = false;
    const start = (e: TouchEvent) => { if (window.scrollY <= 0) { y0 = e.touches[0].clientY; pulling = true; } };
    const end = (e: TouchEvent) => {
      if (!pulling) return; pulling = false;
      const dy = (e.changedTouches[0]?.clientY || 0) - y0;
      if (dy > 110 && window.scrollY <= 0) { setRefreshing(true); window.dispatchEvent(new Event("reachora:refresh")); setTimeout(() => setRefreshing(false), 1200); }
    };
    window.addEventListener("touchstart", start, { passive: true }); window.addEventListener("touchend", end, { passive: true });
    return () => { window.removeEventListener("touchstart", start); window.removeEventListener("touchend", end); };
  }, []);

  const pick = (id: string) => { setAccountState(id); localStorage.setItem("reachora_account", id); };
  const currency = accounts.find((a) => a.id === account)?.currency || "USD";

  return (
    <Ctx.Provider value={{ accounts, account, currency }}>
      <div className="min-h-screen md:pl-64">
        {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-slate-200 transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <Link href="/dashboard" className="flex items-center gap-3 p-5">
            <img src="/logo.png" alt="Reachora" className="h-10 w-10 rounded-lg" />
            <span className="text-xl font-bold text-white">Reach<span className="text-brand">ora</span></span>
          </Link>
          <nav className="flex-1 space-y-1 overflow-y-auto px-3">
            {NAV.map(([key, href]) => {
              const active = path === href || path.startsWith(href + "/");
              return (
                <Link key={href} href={href} className={`block rounded-lg px-4 py-2.5 text-sm font-medium ${active ? "bg-azure/20 text-brand" : "hover:bg-white/5"}`}>{t(key)}</Link>
              );
            })}
          </nav>
          <a href="/api/auth/logout" className="m-4 rounded-lg border border-white/15 px-4 py-2 text-center text-sm hover:bg-white/5">{t("nav.logout")}</a>
        </aside>

        <div className="sticky top-0 z-20">
          {!online && <div className="bg-amber px-4 py-2 text-center text-sm font-medium text-white">{t("offline")}</div>}
          {refreshing && <div className="bg-azure px-4 py-1.5 text-center text-xs font-medium text-white">{t("refreshing")}</div>}
          <header className="flex items-center gap-3 border-b bg-white px-4 py-3">
            <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg border p-2 md:hidden">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <select value={account} onChange={(e) => pick(e.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white p-2 text-sm md:max-w-sm">
              {accounts.length === 0 && <option value="">{t("noacc")}</option>}
              {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
            </select>
            <button onClick={() => setLang(lang === "en" ? "bn" : "en")} className="shrink-0 rounded-lg border px-3 py-2 text-sm font-semibold">{lang === "en" ? "বাং" : "EN"}</button>
          </header>
        </div>

        <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}{" "}
              {error.includes("Not connected") && <a href="/api/auth/meta/login" className="font-semibold underline">{t("connect")}</a>}
            </div>
          )}
          {children}
        </main>
      </div>
    </Ctx.Provider>
  );
}
