"use client";
// Phone notifications. Inside the Android app they go through Capacitor's Local Notifications plugin
// (the app is a Capacitor shell, so the plugin is reached through window.Capacitor, no extra web package needed).
// In a normal browser they fall back to the Web Notification API when the browser has it.
export type Perm = "granted" | "denied" | "prompt" | "unsupported";
export type Channel = "messages" | "alerts";

const cap = () => (typeof window !== "undefined" ? (window as any).Capacitor : undefined);
export const isNative = () => { try { return !!cap()?.isNativePlatform?.(); } catch { return false; } };
const LN = () => (isNative() ? cap()?.Plugins?.LocalNotifications : undefined);
const webOk = () => typeof window !== "undefined" && "Notification" in window;

export async function notifStatus(): Promise<Perm> {
  const ln = LN();
  if (ln) {
    try { const r = await ln.checkPermissions(); return r.display === "granted" ? "granted" : r.display === "denied" ? "denied" : "prompt"; } catch { return "unsupported"; }
  }
  if (webOk()) { const p = Notification.permission; return p === "default" ? "prompt" : p === "granted" ? "granted" : "denied"; }
  return "unsupported";
}

let channelsDone = false;
// Android 8+ needs a channel. Two channels so the person can mute one kind in the phone's settings.
export async function ensureChannels() {
  const ln = LN();
  if (!ln || channelsDone) return;
  try {
    await ln.createChannel({ id: "messages", name: "Messages", description: "New Messenger messages on your Pages", importance: 5, visibility: 1, vibration: true, lights: true });
    await ln.createChannel({ id: "alerts", name: "Ad alerts", description: "Rejected ads and low balance", importance: 4, visibility: 1, vibration: true });
    channelsDone = true;
  } catch {}
}

// Shows the system permission dialog (Android 13+ shows it only until the person denies twice).
export async function askNotif(): Promise<Perm> {
  const ln = LN();
  if (ln) {
    try { const r = await ln.requestPermissions(); if (r.display === "granted") { await ensureChannels(); return "granted"; } return r.display === "denied" ? "denied" : "prompt"; } catch { return "unsupported"; }
  }
  if (webOk()) { try { const p = await Notification.requestPermission(); return p === "granted" ? "granted" : p === "denied" ? "denied" : "prompt"; } catch { return "unsupported"; } }
  return "unsupported";
}

// Remember what was already notified, so the same thing is never shown twice.
const SEEN = "reachora_notified";
const readSeen = (): string[] => { try { return JSON.parse(localStorage.getItem(SEEN) || "[]"); } catch { return []; } };
export const wasSeen = (key: string) => readSeen().includes(key);
export const markSeen = (key: string) => { try { localStorage.setItem(SEEN, JSON.stringify([...readSeen().filter((k) => k !== key), key].slice(-300))); } catch {} };
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 2147483000 || 1; };

export async function notify(o: { key: string; title: string; body: string; href?: string; channel?: Channel }): Promise<boolean> {
  if (wasSeen(o.key) || (await notifStatus()) !== "granted") return false;
  markSeen(o.key);
  const ln = LN();
  try {
    if (ln) {
      await ensureChannels();
      await ln.schedule({ notifications: [{ id: hash(o.key), title: o.title, body: o.body, channelId: o.channel || "alerts", smallIcon: "ic_stat_reachora", iconColor: "#1D8EF5", extra: { href: o.href || "/dashboard" } }] });
      return true;
    }
    if (webOk()) { const n = new Notification(o.title, { body: o.body, tag: o.key }); n.onclick = () => { window.focus(); if (o.href) window.location.href = o.href; }; return true; }
  } catch {}
  return false;
}

// Opens the right screen when a notification is tapped.
export function listenTaps(go: (href: string) => void): () => void {
  const ln = LN();
  if (!ln?.addListener) return () => {};
  let handle: any; let dead = false;
  Promise.resolve(ln.addListener("localNotificationActionPerformed", (e: any) => { const h = e?.notification?.extra?.href; if (h) go(String(h)); }))
    .then((hd: any) => { if (dead) hd?.remove?.(); else handle = hd; }).catch(() => {});
  return () => { dead = true; try { handle?.remove?.(); } catch {} };
}
