"use client";
import { useState } from "react";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, btn, card, errc } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import Money from "@/components/Money";
import { Skeleton } from "@/components/Skeleton";

export default function Boost() {
  const { account } = useAccount();
  const { t } = useI18n();
  const pages = useApi("/api/meta/pages");
  const [pageId, setPageId] = useState("");
  const posts = useApi(pageId ? `/api/meta/posts?page=${pageId}` : null);
  const [post, setPost] = useState<any>(null);
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ dailyBudget: "", days: "7", countries: "BD", ageMin: "18", ageMax: "65", gender: "all", startNow: false });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<any>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<any>) => setF((p) => ({ ...p, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const L = (label: string, children: React.ReactNode) => <label className="block space-y-1 text-sm"><span className="font-medium">{label}</span>{children}</label>;
  const total = (Number(f.dailyBudget) || 0) * (Math.round(Number(f.days)) || 0);
  const okStep2 = Number(f.dailyBudget) > 0 && Number(f.days) >= 1 && f.countries.trim() && Number(f.ageMin) >= 18 && Number(f.ageMax) >= Number(f.ageMin);

  async function go() {
    setBusy(true); setErr("");
    try { setDone(await api("/api/meta/boost", { account, pageId, postId: post.id, postText: post.message || "", ...f })); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  if (done) return (
    <div className={card + " space-y-3 text-center"}>
      <h1 className="text-xl font-bold">{t("b.done")}</h1>
      <p className="text-sm text-slate-600">{done.status === "ACTIVE" ? t("b.donelive") : t("b.donepaused")}</p>
      <Link href="/campaigns" className={btn + " inline-block"}>{t("b.back")}</Link>
    </div>
  );

  return (
    <>
      <div><h1 className="text-2xl font-bold">{t("b.title")}</h1><p className="text-sm text-slate-500">{t("b.sub")}</p></div>
      {err && <p className={errc}>{err}</p>}
      {pages.error && <p className={errc}>{pages.error}</p>}

      {step === 0 && (
        <section className={card + " space-y-4"}>
          {L(t("b.page"), <select className={inp} value={pageId} onChange={(e) => { setPageId(e.target.value); setPost(null); }}><option value="">{t("b.choose")}</option>{((pages.data?.data || []) as any[]).map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
          {pageId && <h2 className="text-sm font-medium">{t("b.posts")}</h2>}
          {pageId && posts.loading && !posts.data && <Skeleton className="h-32" />}
          {posts.error && <p className={errc}>{posts.error}</p>}
          {pageId && posts.data && (posts.data.data || []).length === 0 && <p className="text-sm text-slate-500">{t("b.noposts")}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            {((posts.data?.data || []) as any[]).map((p: any) => (
              <button key={p.id} type="button" onClick={() => setPost(p)} className={`flex gap-3 rounded-xl border p-2 text-left ${post?.id === p.id ? "border-azure ring-2 ring-azure" : ""}`}>
                {p.full_picture ? <img src={p.full_picture} alt="" referrerPolicy="no-referrer" className="h-16 w-16 shrink-0 rounded-lg object-cover" /> : <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100" />}
                <span className="line-clamp-3 break-words text-xs text-slate-600">{p.message || t("b.photo")}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 1 && (
        <section className={card + " space-y-4"}>
          <div className="flex gap-3 rounded-xl bg-slate-50 p-2">
            {post?.full_picture && <img src={post.full_picture} alt="" referrerPolicy="no-referrer" className="h-14 w-14 shrink-0 rounded-lg object-cover" />}
            <p className="line-clamp-3 break-words text-xs text-slate-600">{post?.message || t("b.photo")}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {L(t("b.daily"), <input type="number" min="1" inputMode="decimal" className={inp} value={f.dailyBudget} onChange={set("dailyBudget")} />)}
            {L(t("b.days"), <input type="number" min="1" inputMode="numeric" className={inp} value={f.days} onChange={set("days")} />)}
          </div>
          <p className="rounded-lg bg-azure/10 p-3 text-sm font-medium">{t("b.total")}: <Money n={total} /></p>
          {L(t("b.countries"), <input className={inp} value={f.countries} onChange={set("countries")} placeholder="BD, US" />)}
          <div className="grid grid-cols-2 gap-3">
            {L(t("b.agemin"), <input type="number" min="18" max="65" className={inp} value={f.ageMin} onChange={set("ageMin")} />)}
            {L(t("b.agemax"), <input type="number" min="18" max="65" className={inp} value={f.ageMax} onChange={set("ageMax")} />)}
          </div>
          {L(t("b.gender"), <select className={inp} value={f.gender} onChange={set("gender")}><option value="all">{t("b.all")}</option><option value="1">{t("b.men")}</option><option value="2">{t("b.women")}</option></select>)}
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={f.startNow} onChange={set("startNow")} />{t("b.startnow")}</label>
        </section>
      )}

      <div className="flex gap-3">
        {step > 0 && <button className="flex-1 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold" onClick={() => setStep(0)}>{t("b.prev")}</button>}
        {step === 0
          ? <button className={btn + " flex-1"} disabled={!post} onClick={() => setStep(1)}>{t("b.next")}</button>
          : <button className={btn + " flex-1"} disabled={busy || !account || !okStep2} onClick={go}>{busy ? t("b.working") : t("b.go")}</button>}
      </div>
    </>
  );
}
