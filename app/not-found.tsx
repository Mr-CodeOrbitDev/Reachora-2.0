import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6">
      <div className="card w-full max-w-sm space-y-4 p-6 text-center">
        <img src="/logo.png" alt="Reachora" className="mx-auto h-16 w-16 rounded-2xl" />
        <h1 className="text-lg font-bold">Page not found</h1>
        <p className="text-sm text-ink-soft">পেজটি খুঁজে পাওয়া যায়নি।</p>
        <Link href="/" className="btn btn-primary">Home</Link>
      </div>
    </main>
  );
}
