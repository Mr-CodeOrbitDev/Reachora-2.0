"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

export type Acc = { id: string; name: string; currency: string };
const Ctx = createContext<{ accounts: Acc[]; account: string; currency: string }>({ accounts: [], account: "", currency: "USD" });
export const useAccount = () => useContext(Ctx);

const NAV: [string, string][] = [
  ["Dashboard", "/dashboard"], ["Campaigns", "/campaigns"], ["Audiences", "/audiences"], ["Creatives", "/creatives"],
  ["Reports", "/reports"], ["Billing", "/billing"], ["Tools", "/tools"], ["Settings", "/settings"], ["Support", "/support"],
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [accounts, setAccounts] = useState<Acc[]>([]);
  const [account, setAccountState] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/meta/adaccounts").then((r) => r.json()).then((d) => {
      if (d.error) return setError(d.error);
      const list: Acc[] = d.data || [];
      setAccounts(list);
      const saved = localStorage.getItem("reachora_account");
      setAccountState(list.find((a) => a.id === saved)?.id || list[0]?.id || "");
    }).catch(() => setError("Could not reach the server. Check your connection."));
  }, []);
  useEffect(() => setOpen(false), [path]);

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
            {NAV.map(([label, href]) => {
              const active = path === href || path.startsWith(href + "/");
              return (
                <Link key={href} href={href} className={`block rounded-lg px-4 py-2.5 text-sm font-medium ${active ? "bg-azure/20 text-brand" : "hover:bg-white/5"}`}>{label}</Link>
              );
            })}
          </nav>
          <a href="/api/auth/logout" className="m-4 rounded-lg border border-white/15 px-4 py-2 text-center text-sm hover:bg-white/5">Log out</a>
        </aside>

        <header className="sticky top-0 z-20 flex items-center gap-3 border-b bg-white px-4 py-3">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg border p-2 md:hidden">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <select value={account} onChange={(e) => pick(e.target.value)} className="min-w-0 flex-1 rounded-lg border bg-white p-2 text-sm md:max-w-sm">
            {accounts.length === 0 && <option value="">No ad account</option>}
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.id})</option>)}
          </select>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-8">
          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}{" "}
              {error.includes("Not connected") && <a href="/api/auth/meta/login" className="font-semibold underline">Connect your Meta account</a>}
            </div>
          )}
          {children}
        </main>
      </div>
    </Ctx.Provider>
  );
}
