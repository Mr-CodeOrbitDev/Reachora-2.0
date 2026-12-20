"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { cx } from "@/lib/api";
import { Icon, Sheet } from "@/components/ui";
import Onboarding from "@/components/Onboarding";
import PermissionGate from "@/components/PermissionGate";
import NotifyWatcher from "@/components/NotifyWatcher";
import { KEYS, useLocal } from "@/lib/store";
import AppLock, { PinPad, hasPin, hashPin } from "@/components/AppLock";
import { UndoProvider } from "@/components/Undo";
import FbSwitcher, { useFbT } from "@/components/FbSwitcher";

export type Acc = { id: string; name: string; currency: string; account_status?: number; amount_spent?: string; balance?: string };
// client = "Client view": a read-only mode for showing results to someone else.
const Ctx = createContext<{ accounts: Acc[]; account: string; currency: string; pick: (id: string) => void; client: boolean; setClient: (v: boolean) => void }>({ accounts: [], account: "", currency: "USD", pick: () => {}, client: false, setClient: () => {} });
export const useAccount = () => useContext(Ctx);

const GROUPS: { title: string; items: [string, string, string][] }[] = [
  { title: "nav.g.ads", items: [["nav.dashboard", "/dashboard", "dashboard"], ["nav.campaigns", "/campaigns", "campaigns"], ["nav.boost", "/boost", "boost"], ["nav.recs", "/recommendations", "bulb"], ["nav.audiences", "/audiences", "audiences"], ["nav.creatives", "/creatives", "creatives"]] },
  { title: "nav.g.page", items: [["nav.pages", "/pages", "pages"], ["nav.templates", "/templates", "message"]] },
  { title: "nav.g.manage", items: [["nav.reports", "/reports", "reports"], ["nav.rules", "/rules", "bot"], ["nav.accounts", "/accounts", "wallet"], ["nav.billing", "/billing", "billing"], ["nav.tools", "/tools", "tools"]] },
  { title: "nav.g.account", items: [["nav.settings", "/settings", "settings"], ["nav.support", "/support", "support"]] },
];
const TABS: [string, string, string][] = [["nav.dashboard", "/dashboard", "dashboard"], ["nav.campaigns", "/campaigns", "campaigns"], ["nav.boost", "/boost", "boost"], ["nav.reports", "/reports", "reports"]];
// In Client view only these screens are available.
const CLIENT_OK = ["/dashboard", "/campaigns", "/reports", "/recommendations", "/accounts", "/support"];

export default function Shell({ children }: { children: React.ReactNode }) {
  return <I18nProvider><UndoProvider><AppLock><Inner>{children}</Inner></AppLock></UndoProvider></I18nProvider>;
}

function Inner({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "";
  const { t, lang, setLang } = useI18n();
  const fbt = useFbT();
  const [open, setOpen] = useState(false);
  const [pickAcc, setPickAcc] = useState(false);
  const [pickFb, setPickFb] = useState(false);
  const [accounts, setAccounts] = useState<Acc[]>([]);
  const [account, setAccountState] = useState("");
  const [error, setError] = useState("");
  const [online, setOnline] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [client, setClient] = useLocal<boolean>(KEYS.client, false);
  const [exitAsk, setExitAsk] = useState(false);
  const [exitErr, setExitErr] = useState("");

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

  const pick = (id: string) => { setAccountState(id); try { localStorage.setItem("reachora_account", id); } catch {} };
  const cur = accounts.find((a) => a.id === account);
  const currency = cur?.currency || "USD";
  const isOn = (href: string) => path === href || path.startsWith(href + "/");
  const allowed = (href: string) => !client || CLIENT_OK.includes(href);
  const blocked = client && !CLIENT_OK.some((h) => path === h || (path.startsWith(h + "/") && !path.startsWith("/campaigns/new")));
  const tryExit = () => { if (hasPin()) { setExitErr(""); setExitAsk(true); } else setClient(false); };
  const checkExit = async (pin: string) => {
    let saved = ""; try { saved = localStorage.getItem("reachora_pin") || ""; } catch {}
    if (saved && (await hashPin(pin)) === saved) { setExitAsk(false); setClient(false); } else setExitErr(t("lock.wrong"));
  };

  const NavList = ({ onNav }: { onNav?: () => void }) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
      {GROUPS.map((g) => ({ ...g, items: g.items.filter(([, href]) => allowed(href)) })).filter((g) => g.items.length > 0).map((g) => (
        <div key={g.title}>
          <p className="mb-2 px-3 text-xs font-semibold text-white/45">{t(g.title)}</p>
          <ul className="space-y-1">
            {g.items.map(([key, href, icon]) => {
              const on = isOn(href);
              return (
                <li key={href}>
                  <Link href={href} onClick={onNav} className={cx("relative flex min-h-[46px] items-center gap-3 rounded-ctl px-3 text-[15px] font-medium transition-colors", on ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white")}>
                    {on && <span className="absolute -left-4 top-2.5 h-[calc(100%-20px)] w-1 rounded-r-full bg-brand" />}
                    <Icon n={icon} size={20} className={on ? "text-brand" : ""} />{t(key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
  const Brand = () => (
    <Link href="/dashboard" className="flex items-center gap-3 px-6 pb-6 pt-7">
      <img src="/logo.png" alt="Reachora" className="h-10 w-10 rounded-xl" />
      <span className="text-[22px] font-bold tracking-tight text-white">Reach<span className="text-brand">ora</span></span>
    </Link>
  );
  const FbBtn = () => (
    <button onClick={() => { setOpen(false); setPickFb(true); }} className="m-4 mb-2 flex min-h-[46px] items-center justify-center gap-2 rounded-ctl bg-white/10 text-sm font-semibold text-white transition-colors hover:bg-white/15"><Icon n="audiences" size={18} />{fbt("fb.switch")}</button>
  );
  const Logout = () => (
    <a href="/api/auth/logout" className="m-4 mt-0 flex min-h-[46px] items-center justify-center gap-2 rounded-ctl border border-white/15 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5"><Icon n="logout" size={18} />{t("nav.logout")}</a>
  );

  return (
    <Ctx.Provider value={{ accounts, account, currency, pick, client, setClient }}>
      <div className="min-h-screen md:pl-72">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col bg-navy md:flex"><Brand /><NavList /><FbBtn /><Logout /></aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 animate-fade bg-navy/60" onClick={() => setOpen(false)} />
            <aside className="relative flex h-full w-[82%] max-w-[320px] animate-drawer flex-col bg-navy pt-[env(safe-area-inset-top)]">
              <button onClick={() => setOpen(false)} aria-label={t("close")} className="absolute right-3 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white"><Icon n="x" size={18} /></button>
              <Brand /><NavList onNav={() => setOpen(false)} /><FbBtn /><Logout />
            </aside>
          </div>
        )}

        {/* Top bar */}
        <div className="sticky top-0 z-30">
          {!online && <div className="flex items-center justify-center gap-2 bg-amber px-4 py-2 text-center text-sm font-semibold text-white"><Icon n="alert" size={16} />{t("offline")}</div>}
          {refreshing && <div className="bg-azure px-4 py-1.5 text-center text-xs font-semibold text-white">{t("refreshing")}</div>}
          {client && <div className="flex items-center justify-between gap-3 bg-navy px-4 py-2 text-xs font-semibold text-white"><span className="flex items-center gap-2"><Icon n="eye" size={15} />{t("client.banner")}</span><button onClick={tryExit} className="min-h-[32px] rounded-lg bg-white/15 px-3 font-bold">{t("client.exit")}</button></div>}
          <header className="flex items-center gap-2.5 border-b border-line bg-white/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur md:px-8">
            <button onClick={() => setOpen(true)} aria-label={t("menu")} className="grid h-12 w-12 shrink-0 place-items-center rounded-ctl border border-line bg-white md:hidden"><Icon n="menu" /></button>
            <button onClick={() => accounts.length && setPickAcc(true)} aria-label={t("acc.pick")} className="flex min-h-[48px] min-w-0 flex-1 items-center gap-3 rounded-ctl border border-line bg-white px-3 text-left transition-colors hover:bg-canvas md:max-w-sm md:flex-none md:pr-4">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-brand">{(cur?.name || "?").trim().charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold leading-tight">{cur?.name || t("noacc")}</span>{cur && <span className="block truncate text-[11px] leading-tight text-ink-mute">{cur.id}</span>}</span>
              <Icon n="chevron-down" size={18} className="shrink-0 text-ink-mute" />
            </button>
            <div role="group" aria-label={t("lang.switch")} className="flex h-12 shrink-0 items-center rounded-ctl bg-canvas p-1 text-[13px] font-bold">
              {(["en", "bn"] as const).map((l) => <button key={l} onClick={() => setLang(l)} className={cx("h-full min-w-[42px] rounded-xl px-2 transition-all duration-200", lang === l ? "bg-white text-ink shadow-card" : "text-ink-mute")}>{l === "en" ? "EN" : "বাং"}</button>)}
            </div>
          </header>
        </div>

        <main className="mx-auto max-w-6xl space-y-6 px-4 pb-32 pt-6 md:px-8 md:pb-12 md:pt-8">
          {error && (
            <div className="alert-bad">
              {error}{" "}
              {error.includes("Not connected") && <a href="/api/auth/meta/login" className="font-bold underline">{t("connect")}</a>}
            </div>
          )}
          <div key={path} className="page-in space-y-6 print:space-y-3">{blocked ? <div className="card space-y-3 p-6 text-center"><p className="text-sm text-ink-soft">{t("client.blocked")}</p><Link href="/dashboard" className="btn btn-primary btn-sm">{t("nav.dashboard")}</Link></div> : children}</div>
        </main>

        {/* Mobile tab bar */}
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
          <ul className={cx("mx-auto grid max-w-md", client ? "grid-cols-4" : "grid-cols-5")}>
            {TABS.filter(([, href]) => allowed(href)).map(([key, href, icon]) => {
              const on = isOn(href); const hero = href === "/boost";
              return (
                <li key={href}>
                  <Link href={href} className={cx("flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors", on ? "text-azure" : "text-ink-mute")}>
                    {hero
                      ? <span className={cx("-mt-6 grid h-12 w-12 place-items-center rounded-2xl text-white shadow-[0_10px_24px_-8px_rgba(29,142,245,.8)] transition-transform active:scale-95", on ? "bg-navy" : "bg-azure")}><Icon n={icon} size={22} /></span>
                      : <Icon n={icon} size={22} />}
                    <span className={hero ? "-mt-0.5" : ""}>{t(key)}</span>
                  </Link>
                </li>
              );
            })}
            <li><button onClick={() => setOpen(true)} className="flex min-h-[60px] w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold text-ink-mute"><Icon n="more" size={22} /><span>{t("nav.more")}</span></button></li>
          </ul>
        </nav>

        <Sheet open={pickAcc} onClose={() => setPickAcc(false)} title={t("acc.pick")}>
          <ul className="space-y-1 py-1">
            {accounts.length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-mute">{t("acc.none")}</li>}
            {accounts.map((a) => (
              <li key={a.id}>
                <button onClick={() => { pick(a.id); setPickAcc(false); }} className={cx("flex w-full items-center gap-3 rounded-ctl px-3 py-3.5 text-left transition-colors", a.id === account ? "bg-azure/10" : "hover:bg-canvas")}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-brand">{a.name.trim().charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{a.name}</span><span className="block truncate text-xs text-ink-mute">{a.id} · {a.currency}</span></span>
                  {a.id === account && <Icon n="check" size={20} className="check-pop text-azure" />}
                </button>
              </li>
            ))}
          </ul>
          {allowed("/accounts") && <div className="px-2 pb-2"><Link href="/accounts" onClick={() => setPickAcc(false)} className="btn btn-ghost btn-sm w-full">{t("ac.all")}</Link></div>}
        </Sheet>

        <Sheet open={pickFb} onClose={() => setPickFb(false)} title={fbt("fb.title")}>
          <FbSwitcher />
        </Sheet>

        <Sheet open={exitAsk} onClose={() => setExitAsk(false)} title={t("client.exit")}>
          <PinPad title={t("lock.title")} error={exitErr} onDone={checkExit} />
        </Sheet>
        {!client && <><Onboarding /><PermissionGate /><NotifyWatcher account={account} /></>}
      </div>
    </Ctx.Provider>
  );
}
