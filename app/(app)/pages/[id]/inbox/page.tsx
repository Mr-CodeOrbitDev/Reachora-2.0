"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import ErrorBox from "@/components/ErrorBox";
import SavedReplies from "@/components/SavedReplies";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Icon, PageHead } from "@/components/ui";

type Conv = { id: string; updated: string; snippet: string; unread: number; name: string; userId: string };
type Msg = { id: string; text: string; created: string; mine: boolean; name: string; image: string | null; file: string | null };

export default function Inbox() {
  const params = useParams() as any;
  const pageId = String(params?.id || "");
  const { t } = useI18n();
  const convs = useApi(pageId ? `/api/meta/page?page=${pageId}&kind=conversations` : null);
  const [cur, setCur] = useState<Conv | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const open = useCallback(async (c: Conv, quiet = false) => {
    if (!quiet) { setCur(c); setMsgs([]); setLoading(true); }
    setErr("");
    try { const d = await api(`/api/meta/page?page=${pageId}&kind=messages&conv=${c.id}`); setMsgs(d.data as Msg[]); }
    catch (e: any) { setErr(e.message); }
    setLoading(false);
  }, [pageId]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs.length]);
  // Check for new messages every 20 seconds while a chat is open.
  useEffect(() => {
    if (!cur) return;
    const id = setInterval(() => { open(cur, true); }, 20000);
    return () => clearInterval(id);
  }, [cur, open]);

  async function send() {
    if (!cur || !text.trim()) return;
    setBusy(true); setErr("");
    try { await api("/api/meta/page", { page: pageId, action: "send", userId: cur.userId, text }); setText(""); await open(cur, true); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  const list: Conv[] = convs.data?.data || [];
  const back = <Link href={`/pages/${pageId}`} className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("pg.back")}</Link>;

  if (cur) return (
    <>
      <PageHead title={cur.name} back={<button className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure" onClick={() => { setCur(null); convs.reload(); }}><Icon n="back" size={18} />{t("pg.inbox")}</button>} />
      <ErrorBox error={err} />
      <section className="card flex min-h-[50vh] flex-col p-3">
        <div className="flex-1 space-y-2.5 overflow-y-auto p-1">
          {loading && <Skeleton className="h-16" />}
          {msgs.map((m) => (
            <div key={m.id} className={cx("flex", m.mine ? "justify-end" : "justify-start")}>
              <div className={cx("max-w-[82%] rounded-2xl px-3.5 py-2 text-sm", m.mine ? "bg-azure text-white" : "bg-canvas")}>
                {m.image && <img src={m.image} alt="" referrerPolicy="no-referrer" className="mb-1.5 max-h-52 rounded-xl" />}
                {m.file && <a href={m.file} target="_blank" rel="noreferrer" className="mb-1 block underline">{t("pg.file")}</a>}
                {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                <p className={cx("mt-0.5 text-[10px]", m.mine ? "text-white/70" : "text-ink-mute")}>{new Date(m.created).toLocaleString()}</p>
              </div>
            </div>
          ))}
          <div ref={end} />
        </div>
        <div className="mt-2 space-y-2 border-t border-line pt-3">
          <textarea className="field" rows={2} placeholder={t("pg.msgph")} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex flex-wrap gap-2"><button className="btn btn-primary btn-sm" disabled={busy || !text.trim()} onClick={send}><Icon n="send" size={15} />{busy ? "..." : t("pg.send")}</button><SavedReplies onPick={(x) => setText(x)} /><button className="btn btn-ghost btn-sm" onClick={() => open(cur)}><Icon n="refresh" size={15} />{t("pg.refresh")}</button></div>
          <p className="hint">{t("pg.window")}</p>
        </div>
      </section>
    </>
  );

  return (
    <>
      <PageHead title={t("pg.inbox")} sub={t("pg.inboxsub")} back={back} action={<button className="btn btn-ghost btn-sm" onClick={() => convs.reload()}><Icon n="refresh" size={16} /></button>} />
      <ErrorBox error={convs.error} />
      {convs.loading && !convs.data && <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>}
      {convs.data && list.length === 0 && <Empty icon="message" text={t("pg.nomsgs")} />}
      <ul className="stagger card divide-y divide-line">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => open(c)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-canvas">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-canvas text-sm font-bold text-ink-soft">{c.name.charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-[15px] font-semibold">{c.name}</span><span className="shrink-0 text-[11px] text-ink-mute">{new Date(c.updated).toLocaleDateString()}</span></span><span className="block truncate text-sm text-ink-soft">{c.snippet}</span></span>
              {c.unread > 0 && <span className="grid h-6 min-w-[24px] place-items-center rounded-full bg-azure px-1.5 text-xs font-bold text-white">{c.unread}</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
