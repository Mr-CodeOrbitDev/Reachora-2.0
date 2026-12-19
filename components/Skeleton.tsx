export function Skeleton({ className = "h-20" }: { className?: string }) {
  return <div className={`skel ${className}`} />;
}
export function CardsSkeleton({ n = 2 }: { n?: number }) {
  return <div className="grid gap-4 md:grid-cols-2">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl2" />)}</div>;
}
