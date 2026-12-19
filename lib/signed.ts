import { createHmac, timingSafeEqual } from "crypto";
// Verifies and decodes the signed_request that Meta sends to the deauthorize / data deletion callbacks.
export function parseSignedRequest(sr: string, secret: string): any | null {
  const [sig, payload] = sr.split(".");
  if (!sig || !payload || !secret) return null;
  const b64 = (x: string) => Buffer.from(x.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  const expected = createHmac("sha256", secret).update(payload).digest();
  const got = b64(sig);
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return null;
  try { return JSON.parse(b64(payload).toString("utf8")); } catch { return null; }
}
