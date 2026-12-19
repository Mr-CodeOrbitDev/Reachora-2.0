import Link from "next/link";
export default function Home({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 py-12 text-center text-white">
      <img src="/logo.png" alt="Reachora" className="h-40 w-40 rounded-3xl sm:h-52 sm:w-52" />
      <h1 className="mt-6 max-w-xl text-3xl font-bold sm:text-4xl">Run your Facebook ads from one simple dashboard</h1>
      <p className="mt-3 max-w-md text-slate-300">Create campaigns, track your budget and see what each dollar is doing.</p>
      {searchParams.error && <p className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-200">Login failed. Please try connecting again.</p>}
      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <a href="/api/auth/meta/login" className="rounded-xl bg-azure px-6 py-3 font-semibold hover:bg-azure/90">Connect with Meta</a>
        <Link href="/dashboard" className="rounded-xl border border-white/20 px-6 py-3 text-sm hover:bg-white/5">Open dashboard</Link>
      </div>
      <div className="mt-10 flex gap-4 text-xs text-slate-400"><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms</Link><Link href="/data-deletion">Data deletion</Link></div>
    </main>
  );
}
