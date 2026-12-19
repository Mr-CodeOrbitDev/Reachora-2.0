"use client";
import { useMemo } from "react";
import { useApi } from "@/lib/api";

export type Health = "good" | "ok" | "high";
// Compares each campaign's cost per click (last 7 days) with the account average.
// With only one campaign, the click rate is used instead.
export function useHealth(account: string): Record<string, Health> {
  const { data } = useApi(account ? `/api/meta/insights?account=${account}&preset=last_7d&breakdown=` : null);
  return useMemo(() => {
    const rows = ((data?.data || []) as any[]).filter((r) => r.campaign_id && Number(r.spend) > 0 && Number(r.clicks) > 0);
    const out: Record<string, Health> = {};
    if (!rows.length) return out;
    const avg = rows.reduce((s, r) => s + Number(r.spend), 0) / rows.reduce((s, r) => s + Number(r.clicks), 0);
    rows.forEach((r) => {
      if (rows.length >= 2) { const x = Number(r.spend) / Number(r.clicks) / avg; out[r.campaign_id] = x <= 0.85 ? "good" : x >= 1.3 ? "high" : "ok"; }
      else { const c = Number(r.ctr || 0); out[r.campaign_id] = c >= 1 ? "good" : c < 0.5 ? "high" : "ok"; }
    });
    return out;
  }, [data]);
}
