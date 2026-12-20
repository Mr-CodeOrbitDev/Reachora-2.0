import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

// In the Android app, Facebook sign-in happens in the phone's browser. When it finishes, the browser hands the new session
// back to the app inside this short-lived, encrypted package. It can only be opened with the secret code that the app kept
// to itself (c = SHA-256 of that code), so nobody else can use it.
export type Handoff = { t: string; c: string; ttl: number; e: number };
const key = () => createHash("sha256").update("reachora-handoff:" + (process.env.META_APP_SECRET || "")).digest();
export const sha256hex = (s: string) => createHash("sha256").update(s).digest("hex");

export function sealHandoff(p: Handoff): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(p), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}
export function openHandoff(blob: string): Handoff | null {
  try {
    const b = Buffer.from(blob, "base64url");
    if (b.length < 29) return null;
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    const out = Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
    return JSON.parse(out) as Handoff;
  } catch { return null; }
}
