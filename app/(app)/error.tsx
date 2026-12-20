"use client";

// Shown when one screen crashes. The menu and the rest of the app keep working.
export default function ScreenError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto max-w-md space-y-4 p-6 text-center">
      <h1 className="text-lg font-bold">Something went wrong</h1>
      <p className="text-sm text-ink-soft">কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।</p>
      <div className="grid gap-3">
        <button type="button" className="btn btn-primary" onClick={reset}>Try again / আবার চেষ্টা করুন</button>
        <a href="/dashboard" className="btn btn-ghost">Dashboard</a>
      </div>
    </div>
  );
}
