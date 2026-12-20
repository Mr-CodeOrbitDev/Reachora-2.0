"use client";
// Opens an outside page (for example Meta's secure payment page).
// In the Android app with the browser plugin it opens as a tab on top of the app and closing it returns to the app.
// Otherwise it opens in a new browser tab.
export function openLink(url: string) {
  try {
    const B = (window as any).Capacitor?.Plugins?.Browser;
    if (B?.open) { Promise.resolve(B.open({ url })).catch(() => window.open(url, "_blank", "noopener")); return; }
  } catch {}
  window.open(url, "_blank", "noopener");
}
