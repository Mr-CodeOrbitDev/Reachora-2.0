"use client";
import { useState } from "react";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { api, useApi, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import Money from "@/components/Money";
import { Skeleton } from "@/components/Skeleton";
import { Empty, Field, Icon, PageHead, Picker, Segmented, Steps, Switch } from "@/components/ui";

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
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<any>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const total = (Number(f.dailyBudget) || 0) * (Math.round(Number(f.days)) || 0);
  const okStep2 = Number(f.dailyBudget) > 0 && Number(f.days) >= 1 && f.countries.trim() && Number(f.ageMin) >= 18 && Number(f.ageMax) >= Number(f.ageMin);
  const pageList = ((pages.data?.data || []) as any[]).map((p: any) => ({ value: p.id as string, label: p.name as string }));

  async function go() {
    setBusy(true); setErr("");
    try { setDone(await api("/api/meta/boost", { account, pageId, postId: post.id, postText: post.message || "", ...f })); }
    catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  if (done) return (
    <div className="card mx-auto mt-6 max-w-md space-y-4 p-8 text-center">
      <span className="check-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/10 text-ok"><Icon n="check" size={32} /></span>
      <h1 className="text-xl font-bold">{t("b.done")}</h1>
      <p className="text-sm leading-relaxed text-ink-soft">{done.status === "ACTIVE" ? t("b.donelive") : t("b.donepaused")}</p>
      <Link href="/campaigns" className="btn btn-primary w-full">{t("b.back")}</Link>
    </div>
  );

  return (
    <>
      <PageHead title={t("b.title")} sub={t("b.sub")} />
      <div className="card px-3 py-4"><Steps items={[t("b.s1"), t("b.s2")]} current={step} /></div>
      {err && <p className="alert-bad">{err}</p>}
      {pages.error && <p className="alert-bad">{pages.error}</p>}

      {step === 0 && (
        <section className="card animate-rise space-y-5 p-5">
          <Field label={t("b.page")}>
            <Picker value={pageId} onChange={(v) => { setPageId(v); setPost(null); }} options={pageList} placeholder={t("b.choose")} title={t("b.page")} />
          </Field>
          {pageId && <h2 className="text-sm font-bold text-ink-soft">{t("b.posts")}</h2>}
          {pageId && posts.loading && !posts.data && <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>}
          {posts.error && <p className="alert-bad">{posts.error}</p>}
          {pageId && posts.data && (posts.data.data || []).length === 0 && <Empty icon="creatives" text={t("b.noposts")} />}
          <div className="stagger grid gap-3 sm:grid-cols-2">
            {((posts.data?.data || []) as any[]).map((p: any) => {
              const on = post?.id === p.id;
              return (
                <button key={p.id} type="button" onClick={() => setPost(p)} className={cx("relative flex gap-3 rounded-ctl border p-2.5 text-left transition-all duration-150 active:scale-[.98]", on ? "border-azure bg-azure/5 ring-2 ring-azure/30" : "border-line bg-white hover:border-azure/40")}>
                  {p.full_picture ? <img src={p.full_picture} alt="" referrerPolicy="no-referrer" className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover" /> : <div className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-xl bg-canvas text-ink-mute"><Icon n="creatives" size={22} /></div>}
                  <span className="line-clamp-3 break-words pr-6 text-[13px] leading-snug text-ink-soft">{p.message || t("b.photo")}</span>
                  {on && <span className="check-pop absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-azure text-white"><Icon n="check" size={14} /></span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {step === 1 && (
        <div className="animate-rise space-y-5">
          <section className="card p-4">
            <div className="flex items-center gap-3">
              {post?.full_picture ? <img src={post.full_picture} alt="" referrerPolicy="no-referrer" className="h-14 w-14 shrink-0 rounded-xl object-cover" /> : <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-canvas text-ink-mute"><Icon n="creatives" size={20} /></div>}
              <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-ink-soft">{t("b.selected")}</p><p className="line-clamp-2 break-words text-[13px] leading-snug">{post?.message || t("b.photo")}</p></div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(0)}>{t("b.change")}</button>
            </div>
          </section>

          <section className="card space-y-5 p-5">
            <h2 className="text-base font-bold">{t("b.budget")}</h2>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("b.daily")}><input type="number" min="1" inputMode="decimal" placeholder="0" className="field" value={f.dailyBudget} onChange={set("dailyBudget")} /></Field>
              <Field label={t("b.days")}><input type="number" min="1" inputMode="numeric" className="field" value={f.days} onChange={set("days")} /></Field>
            </div>
            <div className="flex items-center justify-between rounded-ctl bg-navy px-4 py-3.5 text-white">
              <span className="text-sm text-white/70">{t("b.total")}</span>
              <span className="text-lg font-bold tabular-nums"><Money n={total} /></span>
            </div>
          </section>

          <section className="card space-y-5 p-5">
            <h2 className="text-base font-bold">{t("b.audience")}</h2>
            <Field label={t("b.countries")}><input className="field" value={f.countries} onChange={set("countries")} placeholder="BD, US" autoCapitalize="characters" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("b.agemin")}><input type="number" min="18" max="65" inputMode="numeric" className="field" value={f.ageMin} onChange={set("ageMin")} /></Field>
              <Field label={t("b.agemax")}><input type="number" min="18" max="65" inputMode="numeric" className="field" value={f.ageMax} onChange={set("ageMax")} /></Field>
            </div>
            <div><span className="label">{t("b.gender")}</span><Segmented value={f.gender} onChange={(v) => setF((p) => ({ ...p, gender: v }))} options={[["all", t("b.all")], ["1", t("b.men")], ["2", t("b.women")]]} /></div>
          </section>

          <section className={cx("card p-4 transition-colors", f.startNow && "border-amber/50 bg-amber/5")}>
            <Switch tone="amber" checked={f.startNow} onChange={(v) => setF((p) => ({ ...p, startNow: v }))} label={t("b.startnow")} />
          </section>
        </div>
      )}

      <div className="sticky bottom-[76px] z-20 -mx-1 flex gap-3 rounded-2xl bg-canvas/90 p-1 backdrop-blur md:static md:bg-transparent md:p-0 md:backdrop-blur-0">
        {step > 0 && <button className="btn btn-ghost flex-1" onClick={() => setStep(0)}>{t("b.prev")}</button>}
        {step === 0
          ? <button className="btn btn-primary flex-1" disabled={!post} onClick={() => setStep(1)}>{t("b.next")}<Icon n="chevron-right" size={18} /></button>
          : <button className="btn btn-primary flex-[2]" disabled={busy || !account || !okStep2} onClick={go}><Icon n="boost" size={18} />{busy ? t("b.working") : t("b.go")}</button>}
      </div>
    </>
  );
}
