// Share text with the phone's share sheet when there is one, otherwise copy it.
export async function shareText(text: string): Promise<"shared" | "copied" | "failed"> {
  try {
    if (typeof navigator !== "undefined" && (navigator as any).share) { await (navigator as any).share({ text }); return "shared"; }
  } catch (e: any) { if (e?.name === "AbortError") return "shared"; }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "failed"; }
}
export const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const mailLink = (subject: string, body: string) => `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
