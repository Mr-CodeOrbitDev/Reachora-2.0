// "01712-345678", "8801712345678" and "+8801712345678" all become +8801712345678.
export function normalizePhone(raw: string): string {
  const s = String(raw || "").trim();
  const digits = s.replace(/\D/g, "");
  if (!digits) return "";
  if (s.startsWith("+")) return "+" + digits;
  if (digits.startsWith("00")) return "+" + digits.slice(2);
  if (digits.startsWith("880")) return "+" + digits;
  if (digits.startsWith("01") && digits.length === 11) return "+88" + digits;
  if (digits.startsWith("1") && digits.length === 10) return "+880" + digits;
  return "+" + digits;
}
export const validPhone = (p: string) => /^\+\d{8,15}$/.test(p);
