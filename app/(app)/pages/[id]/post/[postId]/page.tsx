"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, cx, useApi } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import ErrorBox from "@/components/ErrorBox";
import { VideoPlayer, type PagePost } from "@/components/PostMedia";
import SavedReplies from "@/components/SavedReplies";
import { useUndo } from "@/components/Undo";
import { Empty, Icon, PageHead, Sheet } from "@/components/ui";

type Cmt = { id: string; message: string; created: string; likes: number; replies: number; hidden: boolean; liked: boolean; name: string; avatar: string | null; canPrivate: boolean; image: string | null };

function Comment({ c, page, onGone, depth = 0 }: { c: Cmt; page: string; onGone: () => void; depth?: number }) {
  const { t } = useI18n();
  const toast = useUndo();
  const [me, setMe] = useState(c);
  const [mode, setMode] = useState<"" | "reply" | "private">("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [kids, setKids] = useState<Cmt[] | null>(null);
  const [confirm, setConfirm] = useState(false);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true); setErr("");
    try { await fn(); if (ok) toast(ok); } catch (e: any) { setErr(e.message); }
    setBusy(false);
  };
  const loadKids = () => run(async () => { const d = await api(`/api/meta/page?page=${page}&kind=replies&comment=${me.id}`); setKids((d.data as Cmt[]).slice().reverse()); });
  const send = () => run(async () => {
    await api("/api/meta/page", { page, action: mode === "private" ? "private" : "reply", id: me.id, message: text });
    setText(""); setMode(""); toast(mode === "private" ? t("pg.sentprivate") : t("pg.replied"));
    if (mode === "reply") { setMe((x) => ({ ...x, replies: x.replies + 1 })); await loadKids(); }
  });
  const like = () => run(async () => { await api("/api/meta/page", { page, action: "like", id: me.id, on: !me.liked }); setMe((x) => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) })); });
  const hide = () => run(async () => { await api("/api/meta/page", { page, action: "hide", id: me.id, hidden: !me.hidden }); setMe((x) => ({ ...x, hidden: !x.hidden })); }, me.hidden ? t("pg.unhidden") : t("pg.hidden"));
  const del = () => run(async () => { await api("/api/meta/page", { page, action: "delcomment", id: me.id }); setConfirm(false); toast(t("pg.cdeleted")); onGone(); });

  const act = "flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-ink-soft transition-colors hover:bg-canvas disabled:opacity-50";
  return (
    <div className={cx("flex gap-2.5", depth > 0 && "ml-9")}>
      {me.avatar ? <img src={me.avatar} alt="" referrerPolicy="no-referrer" className="h-9 w-9 shrink-0 rounded-full object-cover" /> : <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-canvas text-sm font-bold text-ink-soft">{me.name.charAt(0).toUpperCase()}</span>}
      <div className="min-w-0 flex-1">
        <div className={cx("rounded-2xl bg-canvas px-3.5 py-2.5", me.hidden && "opacity-60")}>
          <p className="text-[13px] font-bold">{me.name}{me.hidden && <span className="ml-2 text-[11px] font-medium text-ink-mute">{t("pg.hiddentag")}</span>}</p>
          {me.message && <p className="mt-0.5 whitespace-pre-wrap break-words text-sm">{me.message}</p>}
          {me.image && <img src={me.image} alt="" referrerPolicy="no-referrer" className="mt-2 max-h-48 rounded-xl" />}
        </div>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-0.5 pl-1">
          <span className="mr-1.5 text-[11px] text-ink-mute">{new Date(me.created).toLocaleString()}</span>
          <button className={cx(act, me.liked && "!text-azure")} disabled={busy} onClick={like}><Icon n="thumb" size={14} />{me.likes > 0 ? me.likes : t("pg.like")}</button>
          <button className={act} onClick={() => setMode(mode === "reply" ? "" : "reply")}><Icon n="comment" size={14} />{t("pg.reply")}</button>
          {me.canPrivate && <button className={act} onClick={() => setMode(mode === "private" ? "" : "private")}><Icon n="send" size={14} />{t("pg.private")}</button>}
          <button className={act} disabled={busy} onClick={hide}>{me.hidden ? t("pg.unhide") : t("pg.hide")}</button>
          <button className={cx(act, "!text-bad")} onClick={() => setConfirm(true)}><Icon n="trash" size={14} /></button>
        </div>
        {mode && (
          <div className="animate-rise mt-2 space-y-2">
            <textarea className="field" rows={2} autoFocus placeholder={mode === "private" ? t("pg.privateph") : t("pg.replyph")} value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex flex-wrap gap-2"><button className="btn btn-sm btn-primary" disabled={busy || !text.trim()} onClick={send}><Icon n="send" size={15} />{busy ? "..." : t("pg.send")}</button><SavedReplies onPick={(x) => setText(x)} /><button className="btn btn-sm btn-ghost" onClick={() => setMode("")}>{t("c.cancel")}</button></div>
          </div>
        )}
        {err && <div className="mt-2"><ErrorBox error={err} /></div>}
        {depth === 0 && me.replies > 0 && !kids && <button className="mt-1 pl-1 text-xs font-semibold text-azure" onClick={loadKids}>{t("pg.viewreplies")} ({me.replies})</button>}
        {kids && <div className="mt-2.5 space-y-3">{kids.map((k) => <Comment key={k.id} c={k} page={page} depth={1} onGone={() => setKids((x) => (x || []).filter((y) => y.id !== k.id))} />)}</div>}
      </div>
      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("pg.cdelq")}>
        <div className="grid grid-cols-2 gap-3 px-2 pb-2 pt-1"><button className="btn btn-ghost" onClick={() => setConfirm(false)}>{t("c.cancel")}</button><button className="btn bg-bad text-white" disabled={busy} onClick={del}>{t("c.delete")}</button></div>
      </Sheet>
    </div>
  );
}

export default function PostDetail() {
  const params = useParams() as any;
  const router = useRouter();
  const pageId = String(params?.id || "");
  const postId = decodeURIComponent(String(params?.postId || ""));
  const { t } = useI18n();
  const toast = useUndo();
  const post = useApi(postId ? `/api/meta/page?page=${pageId}&kind=post&id=${encodeURIComponent(postId)}` : null);
  const p = post.data as PagePost | null;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [img, setImg] = useState(0);

  const [list, setList] = useState<Cmt[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cerr, setCerr] = useState("");
  const [draft, setDraft] = useState("");

  const loadComments = useCallback(async (more: boolean, cursor: string | null) => {
    setLoading(true); setCerr("");
    try {
      const d = await api(`/api/meta/page?page=${pageId}&kind=comments&post=${encodeURIComponent(postId)}${more && cursor ? `&after=${cursor}` : ""}`);
      setList((x) => (more ? [...x, ...(d.data as Cmt[])] : (d.data as Cmt[])));
      setAfter(d.paging?.next || null);
    } catch (e: any) { setCerr(e.message); }
    setLoading(false);
  }, [pageId, postId]);
  useEffect(() => { loadComments(false, null); }, [loadComments]);

  const run = async (fn: () => Promise<unknown>) => { setBusy(true); setErr(""); try { await fn(); } catch (e: any) { setErr(e.message); } setBusy(false); };
  const save = () => run(async () => { await api("/api/meta/page", { page: pageId, action: "edit", id: postId, message: text }); setEditing(false); toast(t("pg.saved")); post.reload(); });
  const del = () => run(async () => { await api("/api/meta/page", { page: pageId, action: "delete", id: postId }); toast(t("pg.pdeleted")); router.push(`/pages/${pageId}`); });
  const comment = () => run(async () => { await api("/api/meta/page", { page: pageId, action: "comment", id: postId, message: draft }); setDraft(""); toast(t("pg.commented")); loadComments(false, null); });
  const copy = async () => { try { await navigator.clipboard.writeText(p?.permalink || ""); toast(t("pg.copied")); } catch { toast(p?.permalink || "", undefined, false); } };

  return (
    <>
      <PageHead title={t("pg.post")} back={<Link href={`/pages/${pageId}`} className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("pg.back")}</Link>} />
      <ErrorBox error={err || post.error} />

      {p && (
        <section className="card overflow-hidden">
          {p.type === "video" ? <div className="p-3"><VideoPlayer page={pageId} post={p} /></div> : p.images.length > 0 && (
            <div>
              <img src={p.images[img] || p.images[0]} alt="" referrerPolicy="no-referrer" className="max-h-[480px] w-full bg-canvas object-contain" />
              {p.images.length > 1 && <div className="flex gap-2 overflow-x-auto p-2.5 no-scrollbar">{p.images.map((u, i) => <button key={i} onClick={() => setImg(i)} className={cx("h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2", i === img ? "border-azure" : "border-transparent")}><img src={u} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" /></button>)}</div>}
            </div>
          )}
          <div className="space-y-3 p-4">
            {editing ? (
              <div className="space-y-2.5">
                <textarea className="field" rows={6} value={text} onChange={(e) => setText(e.target.value)} />
                <div className="flex gap-2"><button className="btn btn-primary btn-sm flex-1" disabled={busy || !text.trim()} onClick={save}>{busy ? "..." : t("c.save")}</button><button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>{t("c.cancel")}</button></div>
              </div>
            ) : <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">{p.message || t("pg.nomsg")}</p>}
            <p className="text-xs text-ink-mute">{(p.scheduled ? new Date(p.scheduled * 1000) : new Date(p.created)).toLocaleString()}</p>
            <div className="flex gap-4 text-sm font-semibold text-ink-soft">
              <span className="flex items-center gap-1.5"><Icon n="thumb" size={16} />{p.reactions}</span><span className="flex items-center gap-1.5"><Icon n="comment" size={16} />{p.comments}</span><span className="flex items-center gap-1.5"><Icon n="share" size={16} />{p.shares}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-line bg-canvas/50 p-3 sm:grid-cols-4">
            <Link href={`/boost?page=${pageId}&post=${encodeURIComponent(postId)}`} className="btn btn-sm btn-primary"><Icon n="boost" size={16} />{t("nav.boost")}</Link>
            <button className="btn btn-sm btn-ghost" onClick={() => { setText(p.message); setEditing(true); }}><Icon n="edit" size={16} />{t("pg.edit")}</button>
            {p.permalink ? <a href={p.permalink} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost"><Icon n="external" size={16} />{t("pg.onfb")}</a> : <span />}
            <button className="btn btn-sm btn-danger" onClick={() => setConfirm(true)}><Icon n="trash" size={16} />{t("c.delete")}</button>
          </div>
          {p.permalink && <button className="flex w-full items-center justify-center gap-1.5 border-t border-line py-2.5 text-xs font-semibold text-ink-soft" onClick={copy}><Icon n="link" size={14} />{t("pg.copylink")}</button>}
        </section>
      )}

      <section className="card space-y-4 p-4">
        <h2 className="text-base font-bold">{t("pg.comments")} {p ? `(${p.comments})` : ""}</h2>
        <div className="space-y-2">
          <textarea className="field" rows={2} placeholder={t("pg.writecomment")} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="flex flex-wrap gap-2"><button className="btn btn-sm btn-primary" disabled={busy || !draft.trim()} onClick={comment}><Icon n="send" size={15} />{t("pg.send")}</button><SavedReplies onPick={(x) => setDraft(x)} /></div>
        </div>
        <ErrorBox error={cerr} />
        {!loading && !cerr && list.length === 0 && <Empty icon="comment" text={t("pg.nocomments")} />}
        <div className="space-y-4">{list.map((c) => <Comment key={c.id} c={c} page={pageId} onGone={() => setList((x) => x.filter((y) => y.id !== c.id))} />)}</div>
        {after && <button className="btn btn-ghost btn-sm w-full" disabled={loading} onClick={() => loadComments(true, after)}>{loading ? t("loading") : t("pg.more")}</button>}
      </section>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("pg.pdelq")}>
        <div className="space-y-4 px-2 pb-2 pt-1"><p className="text-sm text-ink-soft">{t("pg.pdeltxt")}</p><div className="grid grid-cols-2 gap-3"><button className="btn btn-ghost" onClick={() => setConfirm(false)}>{t("c.cancel")}</button><button className="btn bg-bad text-white" disabled={busy} onClick={del}>{busy ? "..." : t("c.delete")}</button></div></div>
      </Sheet>
    </>
  );
}
