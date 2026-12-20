"use client";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-6">
      <div className="card w-full max-w-sm space-y-4 p-6 text-center">
        <img src="/logo.png" alt="Reachora" className="mx-auto h-16 w-16 rounded-2xl" />
        <h1 className="text-lg font-bold">Something went wrong</h1>
        <p className="text-sm text-ink-soft">কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।</p>
        <div className="grid gap-3">
          <button type="button" className="btn btn-primary" onClick={reset}>Try again / আবার চেষ্টা করুন</button>
          <a href="/" className="btn btn-ghost">Home</a>
        </div>
      </div>
    </main>
  );
}
