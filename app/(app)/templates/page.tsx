"use client";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { parseQA } from "@/lib/qa";
import { KEYS, uid, useLocal, type QA, type Template } from "@/lib/store";
import BackupSheet from "@/components/BackupSheet";
import FlowPreview from "@/components/FlowPreview";
import { useUndo } from "@/components/Undo";
import { Empty, Field, Icon, PageHead, Sheet } from "@/components/ui";

const MAX_QA = 4;
const blank = (kind: Template["kind"]): Template => ({ id: uid(), name: "", kind, greeting: "", items: [{ q: "", a: "" }], prefill: "", text: "", updated: Date.now() });

export default function Templates() {
  const { t } = useI18n();
  const toast = useUndo();
  const [list, setList] = useLocal<Template[]>(KEYS.templates, []);
  const [tab, setTab] = useState<Template["kind"]>("ads");
  const [edit, setEdit] = useState<Template | null>(null);
  const [del, setDel] = useState<Template | null>(null);
  const [paste, setPaste] = useState("");
  const [note, setNote] = useState("");
  const [backup, setBackup] = useState(false);
  const shown = list.filter((x) => x.kind === tab).sort((a, b) => b.updated - a.updated);

  const save = () => {
    if (!edit) return;
    const clean: Template = { ...edit, name: edit.name.trim(), items: edit.items.filter((i) => i.q.trim() || i.a.trim()), updated: Date.now() };
    setList((l) => (l.some((x) => x.id === clean.id) ? l.map((x) => (x.id === clean.id ? clean : x)) : [...l, clean]));
    setEdit(null); setPaste(""); setNote(""); toast(t("tp.saved_ok"));
  };
  const setItem = (i: number, k: keyof QA, v: string) => setEdit((e) => (e ? { ...e, items: e.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)) } : e));
  const importQA = (text: string) => {
    const got = parseQA(text);
    if (!got.length) { setNote(t("tp.importnone")); return; }
    setEdit((e) => (e ? { ...e, items: got.slice(0, MAX_QA) } : e));
    setNote(got.length > MAX_QA ? `${t("tp.importmax")} (${got.length} → ${MAX_QA})` : `${got.length} ${t("tp.imported")}`);
    setPaste("");
  };
  const dup = (x: Template) => { setList((l) => [...l, { ...x, id: uid(), name: `${x.name} (2)`, updated: Date.now() }]); toast(t("tp.duped")); };
  const okSave = !!edit && edit.name.trim().length > 0 && (edit.kind === "reply" ? edit.text.trim().length > 0 : edit.items.some((i) => i.q.trim() && i.a.trim()) || edit.greeting.trim().length > 0 || edit.prefill.trim().length > 0);

  return (
    <>
      <PageHead title={t("tp.title")} sub={t("tp.sub")} action={<button className="btn btn-primary btn-sm md:min-h-[48px] md:px-5" onClick={() => setEdit(blank(tab))}><Icon n="plus" size={18} />{t("tp.new")}</button>} />

      <div className="grid grid-cols-2 rounded-ctl bg-canvas p-1">
        {([["ads", "tp.tab_ads"], ["reply", "tp.tab_reply"]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={cx("min-h-[44px] rounded-xl text-sm font-semibold transition-all", tab === k ? "bg-white text-ink shadow-card" : "text-ink-soft")}>{t(label)}</button>
        ))}
      </div>
      <p className="text-sm leading-relaxed text-ink-soft">{tab === "ads" ? t("tp.help_ads") : t("tp.help_reply")}</p>

      {shown.length === 0 && <Empty icon="message" text={tab === "ads" ? t("tp.empty_ads") : t("tp.empty_reply")} action={<button className="btn btn-primary btn-sm" onClick={() => setEdit(blank(tab))}><Icon n="plus" size={16} />{t("tp.new")}</button>} />}

      <div className="stagger grid gap-3.5 md:grid-cols-2">
        {shown.map((x) => (
          <article key={x.id} className="card space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><h3 className="break-words text-[15px] font-bold">{x.name}</h3><p className="text-xs text-ink-mute">{x.kind === "ads" ? `${x.items.length} ${t("tp.questions")}` : `${x.text.length} ${t("tp.chars")}`}</p></div>
            </div>
            {x.kind === "ads" ? <FlowPreview tpl={x} /> : <p className="line-clamp-4 whitespace-pre-wrap break-words rounded-2xl bg-canvas p-3.5 text-sm">{x.text}</p>}
            <div className="flex flex-wrap gap-2">
              {x.kind === "ads" && <Link href={`/boost?tpl=${x.id}`} className="btn btn-sm btn-primary"><Icon n="boost" size={16} />{t("tp.useboost")}</Link>}
              <button className="btn btn-sm btn-ghost" onClick={() => setEdit({ ...x, items: x.items.length ? x.items : [{ q: "", a: "" }] })}><Icon n="edit" size={16} />{t("pg.edit")}</button>
              <button className="btn btn-sm btn-ghost" onClick={() => dup(x)}><Icon n="copy" size={16} />{t("c.dup")}</button>
              <button className="btn btn-sm btn-danger" aria-label={t("c.delete")} onClick={() => setDel(x)}><Icon n="trash" size={16} /></button>
            </div>
          </article>
        ))}
      </div>

      <button className="btn btn-ghost btn-sm w-full md:w-auto" onClick={() => setBackup(true)}><Icon n="download" size={16} />{t("tp.backup")}</button>

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.kind === "reply" ? t("tp.edit_reply") : t("tp.edit_ads")}>
        {edit && (
          <div className="space-y-4 px-2 pb-3 pt-1">
            <Field label={t("tp.name")}><input className="field" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder={t("tp.nameph")} /></Field>
            {edit.kind === "reply" ? (
              <Field label={t("tp.text")}><textarea className="field" rows={6} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field>
            ) : (
              <>
                <Field label={t("tp.greeting")} hint={t("tp.greethint")}><textarea className="field" rows={3} value={edit.greeting} onChange={(e) => setEdit({ ...edit, greeting: e.target.value })} placeholder={t("tp.defgreet")} /></Field>
                <div className="space-y-3">
                  <div className="flex items-center justify-between"><span className="label !mb-0">{t("tp.qa")}</span><span className="text-xs text-ink-mute">{edit.items.length}/{MAX_QA}</span></div>
                  {edit.items.map((it, i) => (
                    <div key={i} className="space-y-2 rounded-ctl border border-line p-3">
                      <div className="flex items-center gap-2">
                        <input className="field !min-h-[44px]" value={it.q} maxLength={80} onChange={(e) => setItem(i, "q", e.target.value)} placeholder={t("tp.qph")} />
                        <button type="button" aria-label={t("c.delete")} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-canvas" onClick={() => setEdit({ ...edit, items: edit.items.filter((_, j) => j !== i) })}><Icon n="x" size={18} /></button>
                      </div>
                      <textarea className="field" rows={2} value={it.a} onChange={(e) => setItem(i, "a", e.target.value)} placeholder={t("tp.aph")} />
                    </div>
                  ))}
                  {edit.items.length < MAX_QA && <button type="button" className="btn btn-sm btn-ghost w-full" onClick={() => setEdit({ ...edit, items: [...edit.items, { q: "", a: "" }] })}><Icon n="plus" size={16} />{t("tp.addq")}</button>}
                </div>
                <div className="space-y-2.5 rounded-ctl bg-canvas p-3.5">
                  <p className="text-sm font-semibold">{t("tp.import")}</p>
                  <p className="text-xs text-ink-soft">{t("tp.importhelp")}</p>
                  <textarea className="field" rows={3} value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={"কত দাম? | ১২০০ টাকা\nডেলিভারি কতদিন? | ২-৩ দিন"} />
                  <div className="grid grid-cols-2 gap-2.5">
                    <button type="button" className="btn btn-sm btn-ghost" disabled={!paste.trim()} onClick={() => importQA(paste)}>{t("tp.importpaste")}</button>
                    <label className="btn btn-sm btn-ghost cursor-pointer"><Icon n="upload" size={16} />{t("tp.importfile")}<input type="file" accept=".csv,.txt,.json,text/plain,text/csv,application/json" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) importQA(await f.text()); e.target.value = ""; }} /></label>
                  </div>
                  {note && <p className="text-xs font-semibold text-azure">{note}</p>}
                </div>
                <Field label={t("tp.prefill")} hint={t("tp.prefillhint")}><input className="field" value={edit.prefill} onChange={(e) => setEdit({ ...edit, prefill: e.target.value })} /></Field>
                <div><span className="label">{t("tp.preview")}</span><FlowPreview tpl={edit} /></div>
              </>
            )}
            <div className="grid grid-cols-2 gap-3 pt-1"><button className="btn btn-ghost" onClick={() => setEdit(null)}>{t("c.cancel")}</button><button className="btn btn-primary" disabled={!okSave} onClick={save}>{t("c.save")}</button></div>
          </div>
        )}
      </Sheet>

      <Sheet open={!!del} onClose={() => setDel(null)} title={t("tp.delq")}>
        <div className="space-y-4 px-2 pb-2 pt-1"><p className="break-words rounded-ctl bg-canvas px-3.5 py-2.5 text-sm font-semibold">{del?.name}</p><div className="grid grid-cols-2 gap-3"><button className="btn btn-ghost" onClick={() => setDel(null)}>{t("c.cancel")}</button><button className="btn bg-bad text-white" onClick={() => { if (del) setList((l) => l.filter((x) => x.id !== del.id)); setDel(null); toast(t("tp.deleted")); }}>{t("c.delete")}</button></div></div>
      </Sheet>

      <BackupSheet open={backup} onClose={() => setBackup(false)} title={t("tp.backup")} filename="reachora-templates.json"
        getText={() => JSON.stringify({ app: "reachora-templates", items: list }, null, 2)}
        onRestore={(text) => {
          const j = JSON.parse(text);
          if (j?.app !== "reachora-templates" || !Array.isArray(j.items)) throw new Error(t("bk.invalid"));
          const items = (j.items as Template[]).filter((x) => x && x.id && x.name);
          setList((l) => { const ids = new Set(items.map((x) => x.id)); return [...l.filter((x) => !ids.has(x.id)), ...items]; });
          return `${items.length} ${t("bk.restored")}`;
        }} />
    </>
  );
}
