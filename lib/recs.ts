"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useApi } from "@/lib/api";
import type { Row } from "@/components/CampaignCards";

export type Rec = {
  id: string; source: "meta" | "local"; title: string; detail?: string; sub?: string;
  outcome?: string; points?: number; href?: string; tone: "red" | "amber" | "blue";
};
const KEY = "reachora_recs_dismissed";

// Recommendations = what Meta shares with the app (if anything) + tips worked out from your own campaigns.
// Dismissed items are remembered on this device.
export function useRecs(account: string, accountActive: boolean, campaigns: Row[], t: (k: string) => string) {
  const meta = useApi(account ? `/api/meta/recommendations?account=${account}` : null);
  const ads = useApi(account ? `/api/meta/ads?account=${account}` : null);
  const [gone, setGone] = useState<string[]>([]);
  useEffect(() => { try { setGone(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  const save = (n: string[]) => { setGone(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const dismiss = useCallback((id: string) => save(Array.from(new Set([...gone, id]))), [gone]); // eslint-disable-line react-hooks/exhaustive-deps
  const restore = useCallback((id: string) => save(gone.filter((x) => x !== id)), [gone]); // eslint-disable-line react-hooks/exhaustive-deps

  const items = useMemo(() => {
    const out: Rec[] = [];
    ((meta.data?.items || []) as any[]).forEach((x) => out.push({ id: "meta:" + x.id, source: "meta", title: x.title, outcome: x.outcome, points: x.points, tone: "blue" }));
    if (!accountActive) out.push({ id: "local:account", source: "local", title: t("rc.t.acc"), detail: t("rc.t.accd"), tone: "red" });
    const live = campaigns.filter((c) => c.status !== "ARCHIVED");
    live.forEach((c) => {
      if (!(c.budget > 0)) return;
      const p = (c.spent / c.budget) * 100;
      if (c.status === "ACTIVE" && p >= 100) out.push({ id: `local:full:${c.id}`, source: "local", title: t("rc.t.full"), detail: t("rc.t.fulld"), sub: c.name, href: `/campaigns/${c.id}`, tone: "red" });
      else if (c.status === "ACTIVE" && p >= 80) out.push({ id: `local:near:${c.id}`, source: "local", title: `${t("rc.t.near")} (${p.toFixed(0)}%)`, detail: t("rc.t.neard"), sub: c.name, href: `/campaigns/${c.id}`, tone: "amber" });
      else if (c.status === "PAUSED" && p < 50 && !c.ended) out.push({ id: `local:paused:${c.id}`, source: "local", title: t("rc.t.paused"), detail: t("rc.t.pausedd"), sub: c.name, href: `/campaigns/${c.id}`, tone: "blue" });
    });
    ((ads.data?.data || []) as any[]).filter((a) => ["DISAPPROVED", "WITH_ISSUES"].includes(a.effective_status)).forEach((a) => out.push({ id: `local:rej:${a.id}`, source: "local", title: t("rc.t.rej"), detail: t("rc.t.rejd"), sub: a.name, href: "/support", tone: "red" }));
    if (live.length > 0 && !live.some((c) => c.status === "ACTIVE")) out.push({ id: "local:noactive", source: "local", title: t("rc.t.noact"), detail: t("rc.t.noactd"), href: "/boost", tone: "blue" });
    return out;
  }, [meta.data, ads.data, campaigns, accountActive, t]);

  return {
    available: items.filter((i) => !gone.includes(i.id)),
    dismissed: items.filter((i) => gone.includes(i.id)),
    score: (meta.data?.score ?? null) as number | null,
    loading: meta.loading && !meta.data,
    dismiss, restore,
  };
}
