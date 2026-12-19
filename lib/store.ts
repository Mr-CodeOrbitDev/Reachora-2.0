"use client";
import { useCallback, useEffect, useState } from "react";

// Small things the app remembers on this device (templates, presets, notes, switches).
export function useLocal<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void, boolean] {
  const [val, setVal] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const s = localStorage.getItem(key); if (s !== null) setVal(JSON.parse(s)); } catch {}
    setReady(true);
  }, [key]);
  const set = useCallback((v: T | ((p: T) => T)) => {
    setVal((prev) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);
  return [val, set, ready];
}

export type QA = { q: string; a: string };
// kind "ads": greeting + question buttons that Meta answers for you in Messenger / WhatsApp ads.
// kind "reply": one saved text you can paste into a comment or message reply.
export type Template = { id: string; name: string; kind: "ads" | "reply"; greeting: string; items: QA[]; prefill: string; text: string; updated: number };
export type Preset = { id: string; name: string; data: Record<string, unknown>; updated: number };
export type Notes = Record<string, { client: string; note: string }>;

export const KEYS = { templates: "reachora_templates", presets: "reachora_presets", notes: "reachora_notes", wa: "reachora_last_wa", client: "reachora_client_mode", onboarded: "reachora_onboarded" };
export const uid = () => Math.random().toString(36).slice(2, 10);

// Backup / restore everything the app keeps on the device.
const BACKUP = [KEYS.templates, KEYS.presets, KEYS.notes, KEYS.wa, "reachora_prefs", "reachora_rate", "reachora_lang", "reachora_theme"];
export function exportAll(): string {
  const out: Record<string, string> = {};
  BACKUP.forEach((k) => { try { const v = localStorage.getItem(k); if (v !== null) out[k] = v; } catch {} });
  return JSON.stringify({ app: "reachora", version: 1, data: out }, null, 2);
}
export function importAll(text: string): number {
  const j = JSON.parse(text);
  if (j?.app !== "reachora" || typeof j.data !== "object") throw new Error("This is not a Reachora backup file");
  let n = 0;
  Object.entries(j.data as Record<string, string>).forEach(([k, v]) => { if (BACKUP.includes(k) && typeof v === "string") { localStorage.setItem(k, v); n++; } });
  return n;
}
