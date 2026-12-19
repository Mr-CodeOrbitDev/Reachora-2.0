import type { QA } from "@/lib/store";

// Reads questions and answers from pasted text or a file.
// Accepts: "question | answer", "question<TAB>answer", "question,answer", "Q: ... A: ..." pairs on two lines, or JSON.
export function parseQA(text: string): QA[] {
  const src = text.trim();
  if (!src) return [];
  if (src.startsWith("[") || src.startsWith("{")) {
    try {
      const j = JSON.parse(src);
      const arr: any[] = Array.isArray(j) ? j : Array.isArray(j.items) ? j.items : [];
      return arr.map((x) => ({ q: String(x.q ?? x.question ?? x.title ?? "").trim(), a: String(x.a ?? x.answer ?? x.response ?? "").trim() })).filter((x) => x.q && x.a);
    } catch { /* fall through to plain text */ }
  }
  const lines = src.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out: QA[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const m = l.match(/^(?:q|question|প্রশ্ন)\s*[:：\-]\s*(.+)$/i);
    if (m && lines[i + 1]) {
      const a = lines[i + 1].match(/^(?:a|answer|ans|উত্তর)\s*[:：\-]\s*(.+)$/i);
      if (a) { out.push({ q: m[1].trim(), a: a[1].trim() }); i++; continue; }
    }
    const cut = l.includes("\t") ? l.indexOf("\t") : l.includes("|") ? l.indexOf("|") : l.indexOf(",");
    if (cut > 0) {
      const q = l.slice(0, cut).replace(/^"|"$/g, "").trim(), a = l.slice(cut + 1).replace(/^"|"$/g, "").trim();
      if (q && a) out.push({ q, a });
    }
  }
  return out;
}
