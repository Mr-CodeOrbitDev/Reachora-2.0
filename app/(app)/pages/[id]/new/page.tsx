"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { api, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { compressImage, MAX_UPLOAD } from "@/lib/image";
import ErrorBox from "@/components/ErrorBox";
import SavedReplies from "@/components/SavedReplies";
import { Field, Icon, PageHead, Switch } from "@/components/ui";

type Photo = { file: File; url: string };
const CHUNK = 3.5 * 1024 * 1024;

export default function NewPost() {
  const params = useParams() as any;
  const pageId = String(params?.id || "");
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [link, setLink] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [sched, setSched] = useState(false);
  const [at, setAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState<any>(null);

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    setVideo(null);
    setPhotos((p) => [...p, ...Array.from(files).filter((f) => f.type.startsWith("image/")).map((f) => ({ file: f, url: URL.createObjectURL(f) }))].slice(0, 10));
  };
  const addVideo = (f: File | undefined) => { if (f) { setPhotos([]); setVideo(f); } };
  const hasContent = !!(text.trim() || link.trim() || photos.length || video);
  const timeOk = !sched || (at && new Date(at).getTime() > Date.now() + 10 * 60000);

  async function uploadVideo(f: File) {
    const s = await api("/api/meta/page/video", { page: pageId, phase: "start", size: f.size });
    const session = String(s.upload_session_id);
    let start = Number(s.start_offset), end = Number(s.end_offset);
    while (start < f.size) {
      const to = Math.min(end > start ? end : f.size, start + CHUNK, f.size);
      const fd = new FormData();
      fd.append("page", pageId); fd.append("session", session); fd.append("start", String(start)); fd.append("chunk", f.slice(start, to), "chunk");
      const r = await api("/api/meta/page/video", undefined, fd);
      start = Number(r.start_offset); end = Number(r.end_offset);
      setProg(`${t("pg.uploading")} ${Math.min(100, Math.round((start / f.size) * 100))}%`);
    }
    return api("/api/meta/page/video", { page: pageId, phase: "finish", session, title: text.slice(0, 80), description: text, scheduleAt: sched ? at : undefined });
  }

  async function publish() {
    setBusy(true); setErr(""); setProg("");
    try {
      if (video) { await uploadVideo(video); setDone({ video: true }); }
      else {
        const ids: string[] = [];
        for (let i = 0; i < photos.length; i++) {
          setProg(`${t("pg.uploading")} ${i + 1}/${photos.length}`);
          const f = await compressImage(photos[i].file);
          if (f.size > MAX_UPLOAD) throw new Error(t("pg.toobig"));
          const fd = new FormData(); fd.append("page", pageId); fd.append("file", f);
          ids.push((await api("/api/meta/page/upload", undefined, fd)).id);
        }
        setProg(t("pg.publishing"));
        setDone(await api("/api/meta/page", { page: pageId, action: "post", message: text, link: link.trim() || undefined, media: ids, scheduleAt: sched ? at : undefined }));
      }
    } catch (e: any) { setErr(e.message); }
    setBusy(false); setProg("");
  }

  if (done) return (
    <div className="card mx-auto mt-6 max-w-md space-y-4 p-8 text-center">
      <span className="check-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/10 text-ok"><Icon n="check" size={32} /></span>
      <h1 className="text-xl font-bold">{sched ? t("pg.sched_done") : t("pg.done")}</h1>
      {done.video && <p className="text-sm text-ink-soft">{t("pg.videonote")}</p>}
      <Link href={`/pages/${pageId}`} className="btn btn-primary w-full">{t("pg.backto")}</Link>
    </div>
  );

  return (
    <>
      <PageHead title={t("pg.newpost")} back={<Link href={`/pages/${pageId}`} className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("pg.back")}</Link>} />
      <ErrorBox error={err} />

      <section className="card space-y-4 p-5">
        <Field label={t("pg.text")}>
          <textarea className="field" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("pg.textph")} />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-2"><SavedReplies onPick={(x) => setText((p) => (p ? p + "\n" : "") + x)} /><span className="text-xs text-ink-mute">{text.length}</span></div>
      </section>

      <section className="card space-y-4 p-5">
        <h2 className="text-base font-bold">{t("pg.media")}</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="btn btn-ghost cursor-pointer"><Icon n="creatives" size={18} />{t("pg.addphoto")}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} /></label>
          <label className="btn btn-ghost cursor-pointer"><Icon n="video" size={18} />{t("pg.addvideo")}<input type="file" accept="video/*" className="sr-only" onChange={(e) => { addVideo(e.target.files?.[0]); e.target.value = ""; }} /></label>
        </div>
        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-2.5">
            {photos.map((p, i) => (
              <div key={p.url} className="relative aspect-square overflow-hidden rounded-xl border border-line">
                <img src={p.url} alt="" className="h-full w-full object-cover" />
                <button type="button" aria-label={t("c.delete")} onClick={() => setPhotos((x) => x.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white"><Icon n="x" size={16} /></button>
              </div>
            ))}
          </div>
        )}
        {video && (
          <div className="flex items-center gap-3 rounded-ctl border border-line p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-azure/10 text-azure"><Icon n="video" size={20} /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{video.name}</p><p className="text-xs text-ink-mute">{(video.size / 1048576).toFixed(1)} MB</p></div>
            <button type="button" aria-label={t("c.delete")} onClick={() => setVideo(null)} className="grid h-10 w-10 place-items-center rounded-full text-ink-soft"><Icon n="x" size={18} /></button>
          </div>
        )}
        <p className="hint">{t("pg.mediahint")}</p>
        {!video && <Field label={t("pg.link")}><input className="field" inputMode="url" autoCapitalize="none" placeholder="https://" value={link} onChange={(e) => setLink(e.target.value)} /></Field>}
      </section>

      <section className={cx("card space-y-4 p-5 transition-colors", sched && "border-azure/40")}>
        <Switch checked={sched} onChange={setSched} label={t("pg.schedule")} hint={t("pg.schedhint")} />
        {sched && <Field label={t("pg.when")}><input type="datetime-local" className="field" value={at} onChange={(e) => setAt(e.target.value)} /></Field>}
        {sched && at && !timeOk && <p className="alert-warn">{t("pg.timebad")}</p>}
      </section>

      <div className="sticky bottom-[76px] z-20 -mx-1 rounded-2xl bg-canvas/90 p-1 backdrop-blur md:static md:bg-transparent md:p-0 md:backdrop-blur-0">
        <button className="btn btn-primary w-full" disabled={busy || !hasContent || !timeOk} onClick={publish}><Icon n="send" size={18} />{busy ? prog || t("b.working") : sched ? t("pg.schedbtn") : t("pg.publish")}</button>
      </div>
    </>
  );
}
