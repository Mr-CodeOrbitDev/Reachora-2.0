"use client";

// Sign-in helpers for the Android app (a Capacitor shell). Passkeys do not work inside an app's embedded web view,
// so there Facebook's own login page is opened in the phone's browser (a Chrome tab) and the result is handed back to the app.
// In a normal browser, or when the app has no browser plugin yet, the usual redirect is used.
const cap = () => (typeof window === "undefined" ? undefined : (window as any).Capacitor);
const hex = (b: Uint8Array) => Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
async function sha256Hex(s: string) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return hex(new Uint8Array(d)); }

export function nativeBrowserReady(): boolean {
  const c = cap();
  const P = c?.Plugins;
  return !!(c?.isNativePlatform?.() && P?.Browser?.open && P?.App?.addListener && typeof crypto !== "undefined" && crypto.subtle);
}

// query: extra login options, for example "scope=full".
export async function startLogin(query = "") {
  if (nativeBrowserReady()) {
    try {
      const verifier = hex(crypto.getRandomValues(new Uint8Array(32)));
      localStorage.setItem("reachora_pkce", verifier);
      const challenge = await sha256Hex(verifier);
      await cap().Plugins.Browser.open({ url: `${window.location.origin}/api/auth/meta/login?app=1&challenge=${challenge}${query ? `&${query}` : ""}` });
      return;
    } catch {}
  }
  window.location.href = `/api/auth/meta/login?web=1${query ? `&${query}` : ""}`;
}

// Same as startLogin, but only returns the login link instead of opening it. The person can open it in a private (Incognito)
// browser tab, which has no saved Facebook login, to sign in with a different Facebook ID. The app finishes the sign-in when it is opened again.
export async function loginLink(query = ""): Promise<string> {
  const verifier = hex(crypto.getRandomValues(new Uint8Array(32)));
  localStorage.setItem("reachora_pkce", verifier);
  const challenge = await sha256Hex(verifier);
  return `${window.location.origin}/api/auth/meta/login?app=1&challenge=${challenge}${query ? `&${query}` : ""}`;
}

// Called when the browser sends the person back to the app (reachora://auth?blob=...).
export function finishLogin(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "reachora:") return false;
    const blob = u.searchParams.get("blob");
    const verifier = localStorage.getItem("reachora_pkce");
    if (!blob || !verifier) return false;
    localStorage.removeItem("reachora_pkce");
    window.location.href = `/api/auth/meta/session?blob=${encodeURIComponent(blob)}&v=${verifier}`;
    return true;
  } catch { return false; }
}
