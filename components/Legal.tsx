import Link from "next/link";
export default function Legal({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 md:py-12">
      <Link href="/" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-azure">← Reachora</Link>
      <article className="card mt-2 space-y-4 p-6 text-[15px] leading-relaxed text-ink-soft md:p-8 [&_a]:font-semibold [&_a]:text-azure [&_h2]:pt-3 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink">
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        {children}
      </article>
    </main>
  );
}
