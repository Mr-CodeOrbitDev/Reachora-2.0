"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAccount } from "@/components/Shell";
import { api, cx, useApi } from "@/lib/api";
import { PLACEMENTS, type Goal } from "@/lib/boostSpec";
import { useI18n } from "@/lib/i18n";
import { money } from "@/lib/meta";
import { normalizePhone, validPhone } from "@/lib/phone";
import { KEYS, uid, useLocal, type Preset, type Template } from "@/lib/store";
import ErrorBox from "@/components/ErrorBox";
import FlowPreview from "@/components/FlowPreview";
import Money from "@/components/Money";
import { Thumb, VideoPlayer, type PagePost } from "@/components/PostMedia";
import { Skeleton } from "@/components/Skeleton";
import { useUndo } from "@/components/Undo";
import { Empty, Field, Icon, PageHead, Picker, Segmented, Sheet, Steps, Switch } from "@/components/ui";

type Pick = { key?: string; id?: string; name: string; radius?: number };
type F = {
  pageId: string; goal: Goal; url: string; cta: string; optimize: "clicks" | "lpv"; headline: string; templateId: string; whatsapp: string;
  countries: string[]; regions: Pick[]; cities: Pick[]; ageMin: string; ageMax: string; gender: string; interests: Pick[]; locales: Pick[];
  audiences: string[]; excluded: string[]; advantage: boolean; devices: string; placement: "auto" | "manual"; positions: string[];
  budgetType: "daily" | "lifetime"; amount: string; days: string; startMode: "paused" | "now" | "schedule"; startAt: string; bid: "lowest" | "cap" | "bidcap"; bidAmount: string; campaignName: string; special: string;
};
const INIT: F = {
  pageId: "", goal: "engagement", url: "", cta: "LEARN_MORE", optimize: "clicks", headline: "", templateId: "", whatsapp: "",
  countries: ["BD"], regions: [], cities: [], ageMin: "18", ageMax: "65", gender: "all", interests: [], locales: [], audiences: [], excluded: [], advantage: false, devices: "all", placement: "auto", positions: [],
  budgetType: "daily", amount: "", days: "7", startMode: "paused", startAt: "", bid: "lowest", bidAmount: "", campaignName: "", special: "",
};
const GOALS: { id: Goal; icon: string }[] = [
  { id: "engagement", icon: "thumb" }, { id: "messages", icon: "message" }, { id: "whatsapp", icon: "comment" }, { id: "website", icon: "globe" }, { id: "video", icon: "video" }, { id: "reach", icon: "target" }, { id: "likes", icon: "heart" },
];
const CTAS = ["LEARN_MORE", "SHOP_NOW", "SIGN_UP", "CONTACT_US", "GET_QUOTE", "ORDER_NOW", "BOOK_TRAVEL", "APPLY_NOW", "DOWNLOAD", "WATCH_MORE"];
const QUICK_COUNTRIES = ["BD", "US", "GB", "IN", "SA", "AE", "MY", "SG", "QA", "KW", "OM", "CA", "AU", "IT", "DE"];
const nice = (c: string) => c.split("_").join(" ").toLowerCase().replace(/^./, (x) => x.toUpperCase());

function Chip({ label, onRemove, extra }: { label: string; onRemove: () => void; extra?: React.ReactNode }) {
  return <span className="chip max-w-full bg-azure/10 text-azure"><span className="truncate">{label}</span>{extra}<button type="button" aria-label="Remove" onClick={onRemove} className="grid h-5 w-5 shrink-0 place-items-center rounded-full hover:bg-azure/15"><Icon n="x" size={13} /></button></span>;
}

// Type to search places, interests or languages, then tap a result to add it.
function SearchBox({ kind, placeholder, onPick }: { kind: "location" | "interest" | "locale"; placeholder: string; onPick: (r: any) => void }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (q.trim().length < 2) { setRes([]); return; }
    const id = setTimeout(async () => {
      setBusy(true); setErr("");
      try { const d = await api(`/api/meta/targeting?kind=${kind}&q=${encodeURIComponent(q.trim())}`); setRes(d.data || []); } catch (e: any) { setErr(e.message); }
      setBusy(false);
    }, 350);
    return () => clearTimeout(id);
  }, [q, kind]);
  // When the keyboard opens, bring the search box (and its results) to the top of the screen so nothing hides them.
  const focusUp = () => setTimeout(() => box.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 350);
  return (
    <div ref={box} className="scroll-mt-36 space-y-2">
      <div className="relative">
        <Icon n="search" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" />
        <input className="field !pl-10" value={q} onChange={(e) => setQ(e.target.value)} onFocus={focusUp} placeholder={placeholder} />
        {busy && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-mute">...</span>}
      </div>
      {err && <p className="alert-bad">{err}</p>}
      {res.length > 0 && (
        <ul className="max-h-[40vh] divide-y divide-line overflow-y-auto rounded-ctl border border-line bg-white">
          {res.map((r, i) => (
            <li key={`${r.key || r.id}-${i}`}>
              <button type="button" onClick={() => { onPick(r); setQ(""); setRes([]); }} className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-canvas">
                <span className="min-w-0"><span className="block truncate text-sm font-semibold">{r.name}</span><span className="block truncate text-xs text-ink-mute">{[r.type, r.region, r.country_name].filter(Boolean).join(" · ")}</span></span>
                <Icon n="plus" size={18} className="shrink-0 text-azure" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AdPreview({ page, post, f, tpl }: { page: string; post: PagePost; f: F; tpl?: Template }) {
  const { t } = useI18n();
  const cta = f.goal === "messages" ? t("bt.cta_msg") : f.goal === "whatsapp" ? t("bt.cta_wa") : f.goal === "website" ? nice(f.cta) : f.goal === "likes" ? t("bt.cta_like") : "";
  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-line bg-white text-sm shadow-card">
      <div className="p-3"><p className="font-bold">{page}</p><p className="text-[11px] text-ink-mute">{t("bt.sponsored")}</p><p className="mt-1.5 line-clamp-4 whitespace-pre-wrap break-words text-ink-soft">{post.message}</p></div>
      {post.picture ? <img src={post.picture} alt="" referrerPolicy="no-referrer" className="max-h-72 w-full bg-canvas object-cover" /> : null}
      {cta && <div className="flex items-center justify-between gap-3 bg-canvas p-3"><span className="min-w-0 truncate font-bold">{f.headline || page}</span><span className="shrink-0 rounded-lg bg-line px-3 py-1.5 text-xs font-semibold">{cta}</span></div>}
      {tpl && (f.goal === "messages" || f.goal === "whatsapp") && <div className="border-t border-line p-3"><FlowPreview tpl={tpl} /></div>}
    </div>
  );
}

export default function Boost() {
  const { account, currency } = useAccount();
  const { t, lang } = useI18n();
  const toast = useUndo();
  const pages = useApi("/api/meta/pages");
  const auds = useApi(account ? `/api/meta/audiences?account=${account}` : null);
  const [templates] = useLocal<Template[]>(KEYS.templates, []);
  const [presets, setPresets] = useLocal<Preset[]>(KEYS.presets, []);
  const [f, setF] = useState<F>(INIT);
  const up = useCallback((patch: Partial<F>) => setF((p) => ({ ...p, ...patch })), []);
  const [step, setStep] = useState(0);
  const [post, setPost] = useState<PagePost | null>(null);
  const [posts, setPosts] = useState<PagePost[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [plist, setPlist] = useState(false);
  const [perr, setPerr] = useState("");
  const [find, setFind] = useState("");
  const [watch, setWatch] = useState<PagePost | null>(null);
  const [audSheet, setAudSheet] = useState(false);
  const [presetSheet, setPresetSheet] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [est, setEst] = useState<{ daily: number; monthlyLow: number; monthlyHigh: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<any>(null);

  const pageList = ((pages.data?.data || []) as any[]).map((p: any) => ({ value: p.id as string, label: p.name as string }));
  const pageName = pageList.find((p) => p.value === f.pageId)?.label || "";
  const adTemplates = templates.filter((x) => x.kind === "ads");
  const tpl = adTemplates.find((x) => x.id === f.templateId);
  const phone = normalizePhone(f.whatsapp);

  // Opened from a page's post or a template: preselect them.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const pg = sp.get("page"), pid = sp.get("post"), tp = sp.get("tpl");
    let wa = ""; try { wa = localStorage.getItem(KEYS.wa) || ""; } catch {}
    setF((p) => ({ ...p, whatsapp: wa, ...(tp ? { templateId: tp, goal: "messages" as Goal } : {}), ...(pg ? { pageId: pg } : {}) }));
    if (pg && pid) {
      api(`/api/meta/page?page=${pg}&kind=post&id=${encodeURIComponent(pid)}`).then((d) => { setPost(d as PagePost); setStep(1); }).catch((e: any) => setPerr(e.message));
    }
  }, []);

  const loadPosts = useCallback(async (more: boolean, cursor: string | null) => {
    if (!f.pageId) return;
    setPlist(true); setPerr("");
    try {
      const d = await api(`/api/meta/page?page=${f.pageId}&kind=posts${more && cursor ? `&after=${cursor}` : ""}`);
      setPosts((p) => (more ? [...p, ...(d.data as PagePost[])] : (d.data as PagePost[])));
      setAfter(d.paging?.next || null);
    } catch (e: any) { setPerr(e.message); }
    setPlist(false);
  }, [f.pageId]);
  useEffect(() => { setPosts([]); setAfter(null); if (f.pageId) loadPosts(false, null); }, [f.pageId, loadPosts]);

  const shownPosts = useMemo(() => posts.filter((p) => !find.trim() || p.message.toLowerCase().includes(find.trim().toLowerCase())), [posts, find]);
  const hasLoc = f.countries.length + f.regions.length + f.cities.length > 0;
  const budget = Number(f.amount) || 0, days = Math.round(Number(f.days)) || 0;
  const total = f.budgetType === "lifetime" ? budget : budget * days;
  const startOk = f.startMode !== "schedule" || (!!f.startAt && new Date(f.startAt).getTime() > Date.now() + 5 * 60000);
  const okStep = [
    !!post,
    f.goal === "video" ? post?.type === "video" : f.goal === "whatsapp" ? validPhone(phone) : f.goal === "website" ? /^https?:\/\//.test(f.url) : true,
    hasLoc && Number(f.ageMin) >= 18 && Number(f.ageMax) >= Number(f.ageMin) && (f.placement === "auto" || f.positions.length > 0),
    budget > 0 && days >= 1 && startOk && (f.bid === "lowest" || Number(f.bidAmount) > 0),
    true,
  ][step];

  // Estimated audience size (best effort).
  const audKey = JSON.stringify([f.goal, f.countries, f.regions, f.cities, f.ageMin, f.ageMax, f.gender, f.interests, f.locales, f.audiences, f.excluded, f.advantage, f.devices, f.placement, f.positions]);
  useEffect(() => {
    if (step < 2 || !account || !hasLoc) return;
    const id = setTimeout(async () => { try { setEst(await api("/api/meta/estimate", { account, ...f, locales: f.locales.map((l) => ({ key: l.key })) })); } catch { setEst(null); } }, 800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audKey, step, account]);

  const regionName = useMemo(() => { try { return new Intl.DisplayNames([lang === "bn" ? "bn" : "en"], { type: "region" }); } catch { return null; } }, [lang]);
  const cname = (c: string) => { try { return regionName?.of(c) || c; } catch { return c; } };
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  // Countries added through search (not in the quick list) need their own chips, otherwise the "+" looks like it did nothing.
  const extraCountries = f.countries.filter((c) => !QUICK_COUNTRIES.includes(c));

  const addPlace = (r: any) => {
    if (r.type === "country") { const code = String(r.country_code || r.key); up({ countries: f.countries.includes(code) ? f.countries : [...f.countries, code] }); }
    else if (r.type === "region") up({ regions: f.regions.some((x) => x.key === String(r.key)) ? f.regions : [...f.regions, { key: String(r.key), name: r.name }] });
    else up({ cities: f.cities.some((x) => x.key === String(r.key)) ? f.cities : [...f.cities, { key: String(r.key), name: r.name, radius: 17 }] });
  };

  const applyPreset = (p: Preset) => { const { pageId, ...rest } = p.data as any; setF((x) => ({ ...x, ...rest })); toast(`${t("bt.presetapplied")}: ${p.name}`); };
  const savePreset = () => {
    const { pageId, ...data } = f;
    setPresets((l) => [...l, { id: uid(), name: presetName.trim(), data, updated: Date.now() }]);
    setPresetName(""); setPresetSheet(false); toast(t("bt.presetsaved"));
  };

  async function go() {
    if (!post) return;
    setBusy(true); setErr("");
    try {
      const r = await api("/api/meta/boost", { account, ...f, postId: post.id, postText: post.message, whatsapp: phone, locales: f.locales.map((l) => ({ key: l.key })),
        template: tpl ? { greeting: tpl.greeting, items: tpl.items, prefill: tpl.prefill } : null });
      if (f.goal === "whatsapp") { try { localStorage.setItem(KEYS.wa, phone); } catch {} }
      setDone(r);
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  const reset = () => { setDone(null); setStep(0); setPost(null); setF((p) => ({ ...INIT, whatsapp: p.whatsapp, pageId: p.pageId })); };

  if (done) return (
    <div className="card mx-auto mt-6 max-w-md space-y-4 p-8 text-center">
      <span className="check-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/10 text-ok"><Icon n="check" size={32} /></span>
      <h1 className="text-xl font-bold">{t("b.done")}</h1>
      <p className="text-sm leading-relaxed text-ink-soft">{done.status === "ACTIVE" ? t("b.donelive") : done.status === "SCHEDULED" ? t("bt.donesched") : t("b.donepaused")}</p>
      <div className="space-y-2.5">
        <Link href={`/campaigns/${done.campaignId}`} className="btn btn-primary w-full">{t("bt.viewcamp")}</Link>
        <button className="btn btn-ghost w-full" onClick={reset}>{t("bt.another")}</button>
        <Link href="/campaigns" className="btn btn-ghost w-full">{t("b.back")}</Link>
      </div>
    </div>
  );

  const stepLabels = [t("bt.s1"), t("bt.s2"), t("bt.s3"), t("bt.s4"), t("bt.s5")];
  const card = "card space-y-5 p-5";
  const review: [string, string, number][] = [
    [t("bt.r_goal"), t(`bt.g.${f.goal}`), 1],
    ...(f.goal === "messages" || f.goal === "whatsapp" ? [[t("bt.r_tpl"), tpl ? tpl.name : t("bt.notpl"), 1] as [string, string, number]] : []),
    ...(f.goal === "whatsapp" ? [[t("bt.wa"), phone, 1] as [string, string, number]] : []),
    ...(f.goal === "website" ? [[t("bt.url"), f.url, 1] as [string, string, number]] : []),
    [t("bt.r_where"), [...f.countries.map(cname), ...f.regions.map((r) => r.name), ...f.cities.map((c) => c.name)].join(", "), 2],
    [t("bt.r_people"), `${f.ageMin}–${f.ageMax} · ${f.gender === "all" ? t("b.all") : f.gender === "1" ? t("b.men") : t("b.women")}${f.interests.length ? ` · ${f.interests.map((i) => i.name).join(", ")}` : ""}`, 2],
    [t("bt.r_place"), f.placement === "auto" ? t("bt.auto") : `${f.positions.length} ${t("bt.places")}`, 2],
    [t("bt.r_budget"), f.budgetType === "daily" ? `${money(budget, currency)} ${t("bt.perday")} × ${days}` : `${money(budget, currency)} ${t("bt.lifetime")} · ${days} ${t("c.days")}`, 3],
    [t("bt.r_start"), f.startMode === "now" ? t("bt.now") : f.startMode === "paused" ? t("bt.paused") : new Date(f.startAt).toLocaleString(), 3],
  ];

  return (
    <>
      <PageHead title={t("b.title")} sub={t("bt.sub")} />
      <div className="card px-2 py-4"><Steps items={stepLabels} current={step} /></div>
      <ErrorBox error={err} />
      <ErrorBox error={pages.error} />

      {/* 1. Post */}
      {step === 0 && (
        <section className={cx(card, "animate-rise")}>
          <Field label={t("b.page")}><Picker value={f.pageId} onChange={(v) => { up({ pageId: v }); setPost(null); }} options={pageList} placeholder={t("b.choose")} title={t("b.page")} /></Field>
          {f.pageId && (
            <>
              <div className="flex items-center gap-2.5">
                <div className="relative flex-1"><Icon n="search" size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute" /><input className="field !pl-10" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t("bt.findpost")} /></div>
                <Link href={`/pages/${f.pageId}/new`} className="btn btn-ghost btn-sm shrink-0"><Icon n="plus" size={16} />{t("pg.newpost")}</Link>
              </div>
              <ErrorBox error={perr} />
              {plist && posts.length === 0 && <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>}
              {!plist && !perr && shownPosts.length === 0 && <Empty icon="creatives" text={t("b.noposts")} />}
              <div className="stagger grid gap-3 sm:grid-cols-2">
                {shownPosts.map((p) => {
                  const on = post?.id === p.id;
                  return (
                    <div key={p.id} className={cx("relative rounded-ctl border transition-all duration-150", on ? "border-azure bg-azure/5 ring-2 ring-azure/30" : "border-line bg-white")}>
                      <button type="button" onClick={() => setPost(p)} className="flex w-full gap-3 p-2.5 text-left active:scale-[.99]">
                        <Thumb post={p} size={72} />
                        <span className="min-w-0 flex-1 pr-6"><span className="line-clamp-3 block break-words text-[13px] leading-snug text-ink-soft">{p.message || t("b.photo")}</span><span className="mt-1 flex gap-3 text-[11px] font-semibold text-ink-mute"><span>👍 {p.reactions}</span><span>💬 {p.comments}</span></span></span>
                      </button>
                      {on && <span className="check-pop pointer-events-none absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-azure text-white"><Icon n="check" size={14} /></span>}
                      {p.type === "video" && <button type="button" className="mb-2 ml-2.5 flex items-center gap-1 text-xs font-semibold text-azure" onClick={() => setWatch(p)}><Icon n="play" size={13} />{t("bt.watch")}</button>}
                    </div>
                  );
                })}
              </div>
              {after && <button className="btn btn-ghost btn-sm w-full" disabled={plist} onClick={() => loadPosts(true, after)}>{plist ? t("loading") : t("pg.more")}</button>}
            </>
          )}
        </section>
      )}

      {/* 2. Goal */}
      {step === 1 && post && (
        <div className="animate-rise space-y-5">
          <section className="card flex items-center gap-3 p-4">
            <Thumb post={post} size={56} />
            <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-ink-soft">{t("b.selected")}</p><p className="line-clamp-2 break-words text-[13px] leading-snug">{post.message || t("b.photo")}</p></div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(0)}>{t("b.change")}</button>
          </section>

          <section className={card}>
            <h2 className="text-base font-bold">{t("bt.goalq")}</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {GOALS.map((g) => {
                const off = g.id === "video" && post.type !== "video";
                const on = f.goal === g.id;
                return (
                  <button key={g.id} type="button" disabled={off} onClick={() => up({ goal: g.id })} className={cx("flex items-start gap-3 rounded-ctl border p-3.5 text-left transition-all active:scale-[.99] disabled:opacity-45", on ? "border-azure bg-azure/5 ring-2 ring-azure/25" : "border-line bg-white hover:border-azure/40")}>
                    <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-xl", on ? "bg-azure text-white" : "bg-canvas text-ink-soft")}><Icon n={g.icon} size={20} /></span>
                    <span className="min-w-0"><span className="block text-[15px] font-bold">{t(`bt.g.${g.id}`)}</span><span className="block text-xs leading-snug text-ink-soft">{off ? t("bt.videoonly") : t(`bt.g.${g.id}d`)}</span></span>
                  </button>
                );
              })}
            </div>
          </section>

          {(f.goal === "messages" || f.goal === "whatsapp") && (
            <section className={card}>
              <h2 className="text-base font-bold">{t("bt.msgsetup")}</h2>
              {f.goal === "whatsapp" && (
                <Field label={t("bt.wa")} hint={t("bt.wahint")}>
                  <input className="field" inputMode="tel" placeholder="+8801XXXXXXXXX" value={f.whatsapp} onChange={(e) => up({ whatsapp: e.target.value })} />
                  {f.whatsapp && <span className={cx("mt-1.5 block text-xs font-semibold", validPhone(phone) ? "text-[#067647]" : "text-bad")}>{validPhone(phone) ? `✓ ${phone}` : t("bt.wabad")}</span>}
                </Field>
              )}
              <Field label={t("bt.tpl")}>
                <Picker value={f.templateId} onChange={(v) => up({ templateId: v })} options={[{ value: "", label: t("bt.notpl") }, ...adTemplates.map((x) => ({ value: x.id, label: x.name, sub: `${x.items.length} ${t("tp.questions")}` }))]} placeholder={t("bt.notpl")} title={t("bt.tpl")} />
              </Field>
              {tpl ? <FlowPreview tpl={tpl} /> : <p className="text-xs text-ink-soft">{adTemplates.length ? t("bt.tplhint") : t("bt.tplnone")}</p>}
              <Link href="/templates" className="btn btn-ghost btn-sm w-full">{t("tp.manage")}</Link>
            </section>
          )}

          {f.goal === "website" && (
            <section className={card}>
              <Field label={t("bt.url")}><input className="field" inputMode="url" autoCapitalize="none" placeholder="https://example.com" value={f.url} onChange={(e) => up({ url: e.target.value })} /></Field>
              <Field label={t("n.button")}><Picker value={f.cta} onChange={(v) => up({ cta: v })} options={CTAS.map((c) => ({ value: c, label: nice(c) }))} placeholder="" title={t("n.button")} /></Field>
              <Field label={t("n.headline")}><input className="field" value={f.headline} onChange={(e) => up({ headline: e.target.value })} /></Field>
              <div><span className="label">{t("bt.optimize")}</span><Segmented value={f.optimize} onChange={(v) => up({ optimize: v as F["optimize"] })} options={[["clicks", t("bt.opt_clicks")], ["lpv", t("bt.opt_lpv")]]} /></div>
            </section>
          )}
        </div>
      )}

      {/* 3. Audience */}
      {step === 2 && (
        <div className="animate-rise space-y-5">
          {presets.length > 0 && (
            <section className="card space-y-3 p-4">
              <h2 className="text-sm font-bold text-ink-soft">{t("bt.presets")}</h2>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <span key={p.id} className="inline-flex overflow-hidden rounded-full border border-azure/30">
                    <button type="button" className="min-h-[40px] bg-azure/5 px-3.5 text-[13px] font-semibold text-azure" onClick={() => applyPreset(p)}>{p.name}</button>
                    <button type="button" aria-label={t("c.delete")} className="grid min-h-[40px] w-9 place-items-center border-l border-azure/20 bg-azure/5 text-azure" onClick={() => setPresets((l) => l.filter((x) => x.id !== p.id))}><Icon n="x" size={14} /></button>
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className={card}>
            <h2 className="flex items-center gap-2 text-base font-bold"><Icon n="pin" size={18} className="text-azure" />{t("bt.where")}</h2>
            <div className="flex flex-wrap gap-2">
              {QUICK_COUNTRIES.map((c) => <button key={c} type="button" onClick={() => up({ countries: toggle(f.countries, c) })} className={cx("min-h-[38px] rounded-full border px-3 text-[13px] font-semibold transition-colors", f.countries.includes(c) ? "border-azure bg-azure text-white" : "border-line bg-white text-ink-soft")}>{cname(c)}</button>)}
            </div>
            <SearchBox kind="location" placeholder={t("bt.searchplace")} onPick={addPlace} />
            {(extraCountries.length > 0 || f.regions.length > 0 || f.cities.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {extraCountries.map((c) => <Chip key={c} label={cname(c)} onRemove={() => up({ countries: f.countries.filter((x) => x !== c) })} />)}
                {f.regions.map((r) => <Chip key={r.key} label={r.name} onRemove={() => up({ regions: f.regions.filter((x) => x.key !== r.key) })} />)}
                {f.cities.map((c) => <Chip key={c.key} label={c.name} onRemove={() => up({ cities: f.cities.filter((x) => x.key !== c.key) })} extra={
                  <select aria-label={t("bt.radius")} className="rounded bg-transparent text-xs font-bold" value={c.radius} onChange={(e) => up({ cities: f.cities.map((x) => (x.key === c.key ? { ...x, radius: Number(e.target.value) } : x)) })}>
                    {[10, 17, 25, 40, 80].map((n) => <option key={n} value={n}>+{n} km</option>)}
                  </select>} />)}
              </div>
            )}
            {!hasLoc && <p className="alert-warn">{t("bt.needplace")}</p>}
          </section>

          <section className={card}>
            <h2 className="flex items-center gap-2 text-base font-bold"><Icon n="audiences" size={18} className="text-azure" />{t("bt.who")}</h2>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t("b.agemin")}><input type="number" min="18" max="65" inputMode="numeric" className="field" value={f.ageMin} onChange={(e) => up({ ageMin: e.target.value })} /></Field>
              <Field label={t("b.agemax")}><input type="number" min="18" max="65" inputMode="numeric" className="field" value={f.ageMax} onChange={(e) => up({ ageMax: e.target.value })} /></Field>
            </div>
            <div><span className="label">{t("b.gender")}</span><Segmented value={f.gender} onChange={(v) => up({ gender: v })} options={[["all", t("b.all")], ["1", t("b.men")], ["2", t("b.women")]]} /></div>
            <div className="space-y-2"><span className="label !mb-0">{t("bt.interests")}</span>
              <SearchBox kind="interest" placeholder={t("bt.searchint")} onPick={(r) => up({ interests: f.interests.some((x) => x.id === String(r.id)) ? f.interests : [...f.interests, { id: String(r.id), name: r.name }] })} />
              {f.interests.length > 0 && <div className="flex flex-wrap gap-2">{f.interests.map((i) => <Chip key={i.id} label={i.name} onRemove={() => up({ interests: f.interests.filter((x) => x.id !== i.id) })} />)}</div>}
            </div>
            <div className="space-y-2"><span className="label !mb-0">{t("bt.langs")}</span>
              <SearchBox kind="locale" placeholder={t("bt.searchlang")} onPick={(r) => up({ locales: f.locales.some((x) => x.key === String(r.key)) ? f.locales : [...f.locales, { key: String(r.key), name: r.name }] })} />
              {f.locales.length > 0 && <div className="flex flex-wrap gap-2">{f.locales.map((l) => <Chip key={l.key} label={l.name} onRemove={() => up({ locales: f.locales.filter((x) => x.key !== l.key) })} />)}</div>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><span className="label !mb-0">{t("bt.custom")}</span><button type="button" className="btn btn-sm btn-ghost" onClick={() => setAudSheet(true)}>{t("bt.choose")}</button></div>
              {(f.audiences.length > 0 || f.excluded.length > 0) && <div className="flex flex-wrap gap-2">
                {f.audiences.map((id) => <Chip key={id} label={`+ ${((auds.data?.data || []) as any[]).find((a: any) => a.id === id)?.name || id}`} onRemove={() => up({ audiences: f.audiences.filter((x) => x !== id) })} />)}
                {f.excluded.map((id) => <Chip key={id} label={`− ${((auds.data?.data || []) as any[]).find((a: any) => a.id === id)?.name || id}`} onRemove={() => up({ excluded: f.excluded.filter((x) => x !== id) })} />)}
              </div>}
            </div>
            <Switch checked={f.advantage} onChange={(v) => up({ advantage: v })} label={t("bt.adv")} hint={t("bt.advhint")} />
          </section>

          <section className={card}>
            <h2 className="text-base font-bold">{t("bt.placements")}</h2>
            <Segmented value={f.placement} onChange={(v) => up({ placement: v as F["placement"] })} options={[["auto", t("bt.auto")], ["manual", t("bt.manual")]]} />
            {f.placement === "auto" ? <p className="hint">{t("bt.autohint")}</p> : (
              <div className="grid grid-cols-2 gap-2.5">
                {PLACEMENTS.map(([k]) => <button key={k} type="button" onClick={() => up({ positions: toggle(f.positions, k) })} className={cx("min-h-[46px] rounded-ctl border px-3 text-left text-[13px] font-semibold transition-colors", f.positions.includes(k) ? "border-azure bg-azure/5 text-azure" : "border-line bg-white text-ink-soft")}>{f.positions.includes(k) ? "✓ " : ""}{t(`bt.pl.${k}`)}</button>)}
              </div>
            )}
            <div><span className="label">{t("bt.devices")}</span><Segmented value={f.devices} onChange={(v) => up({ devices: v })} options={[["all", t("bt.alldev")], ["mobile", t("bt.mobile")]]} /></div>
          </section>

          {est && est.daily > 0 && <section className="card flex items-center gap-3 p-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-azure/10 text-azure"><Icon n="target" size={20} /></span><div><p className="text-xs font-semibold text-ink-soft">{t("bt.est")}</p><p className="text-lg font-bold tabular-nums">{est.daily.toLocaleString()} <span className="text-xs font-medium text-ink-mute">{t("bt.estday")}</span></p></div></section>}
        </div>
      )}

      {/* 4. Budget and schedule */}
      {step === 3 && (
        <div className="animate-rise space-y-5">
          <section className={card}>
            <h2 className="text-base font-bold">{t("b.budget")}</h2>
            <Segmented value={f.budgetType} onChange={(v) => up({ budgetType: v as F["budgetType"] })} options={[["daily", t("bt.daily")], ["lifetime", t("bt.lifetimeb")]]} />
            <div className="grid grid-cols-2 gap-3">
              <Field label={f.budgetType === "daily" ? `${t("b.daily")} (${currency})` : `${t("bt.totalb")} (${currency})`}><input type="number" min="1" inputMode="decimal" placeholder="0" className="field" value={f.amount} onChange={(e) => up({ amount: e.target.value })} /></Field>
              <Field label={t("b.days")}><input type="number" min="1" inputMode="numeric" className="field" value={f.days} onChange={(e) => up({ days: e.target.value })} /></Field>
            </div>
            <div className="flex flex-wrap gap-2">{[1, 2, 3, 5, 10, 20].map((n) => <button key={n} type="button" onClick={() => up({ amount: String(n) })} className={cx("min-h-[38px] rounded-full border px-3.5 text-[13px] font-semibold", Number(f.amount) === n ? "border-azure bg-azure text-white" : "border-line bg-white text-ink-soft")}>{money(n, currency)}</button>)}</div>
            <div className="flex items-center justify-between rounded-ctl bg-navy px-4 py-3.5 text-white"><span className="text-sm text-white/70">{t("b.total")}</span><span className="text-lg font-bold tabular-nums"><Money n={total} /></span></div>
          </section>

          <section className={card}>
            <h2 className="flex items-center gap-2 text-base font-bold"><Icon n="calendar" size={18} className="text-azure" />{t("bt.schedule")}</h2>
            <Segmented value={f.startMode} onChange={(v) => up({ startMode: v as F["startMode"] })} options={[["paused", t("bt.paused")], ["now", t("bt.now")], ["schedule", t("bt.sched")]]} />
            <p className="hint">{f.startMode === "paused" ? t("bt.pausedhint") : f.startMode === "now" ? t("bt.nowhint") : t("bt.schedhint")}</p>
            {f.startMode === "schedule" && <Field label={t("n.start")}><input type="datetime-local" className="field" value={f.startAt} onChange={(e) => up({ startAt: e.target.value })} /></Field>}
            {f.startMode === "schedule" && f.startAt && !startOk && <p className="alert-warn">{t("bt.timebad")}</p>}
          </section>

          <section className={card}>
            <h2 className="text-base font-bold">{t("bt.advanced")}</h2>
            <Field label={t("bt.bid")}><Picker value={f.bid} onChange={(v) => up({ bid: v as F["bid"] })} options={[{ value: "lowest", label: t("bt.bid_lowest"), sub: t("bt.bid_lowest_d") }, { value: "cap", label: t("bt.bid_cap"), sub: t("bt.bid_cap_d") }, { value: "bidcap", label: t("bt.bid_bidcap"), sub: t("bt.bid_bidcap_d") }]} placeholder="" title={t("bt.bid")} /></Field>
            {f.bid !== "lowest" && <Field label={`${t("bt.bidamt")} (${currency})`}><input type="number" min="0.01" step="0.01" inputMode="decimal" className="field" value={f.bidAmount} onChange={(e) => up({ bidAmount: e.target.value })} /></Field>}
            <Field label={t("bt.campname")}><input className="field" value={f.campaignName} onChange={(e) => up({ campaignName: e.target.value })} placeholder={`Post: "${(post?.message || "").slice(0, 24)}"`} /></Field>
            <Field label={t("bt.special")} hint={t("bt.specialhint")}><Picker value={f.special} onChange={(v) => up({ special: v })} options={[{ value: "", label: t("bt.sp_none") }, { value: "credit", label: t("bt.sp_credit") }, { value: "employment", label: t("bt.sp_employment") }, { value: "housing", label: t("bt.sp_housing") }, { value: "issues", label: t("bt.sp_issues") }]} placeholder={t("bt.sp_none")} title={t("bt.special")} /></Field>
          </section>
        </div>
      )}

      {/* 5. Review */}
      {step === 4 && post && (
        <div className="animate-rise space-y-5">
          <section className="card divide-y divide-line px-5">
            {review.map(([k, v, s], i) => (
              <div key={i} className="flex items-start justify-between gap-4 py-3.5 text-sm"><span className="shrink-0 text-ink-soft">{k}</span><span className="flex min-w-0 items-start gap-2 text-right font-semibold"><span className="break-words">{v}</span><button type="button" aria-label={t("pg.edit")} className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-azure hover:bg-azure/10" onClick={() => setStep(s)}><Icon n="edit" size={14} /></button></span></div>
            ))}
          </section>
          {est && est.daily > 0 && <section className="card flex items-center gap-3 p-4"><Icon n="target" size={20} className="text-azure" /><p className="text-sm"><span className="font-bold tabular-nums">{est.daily.toLocaleString()}</span> <span className="text-ink-soft">{t("bt.estday")}</span></p></section>}
          <section className="card space-y-3 p-5"><h2 className="text-base font-bold">{t("n.preview")}</h2><AdPreview page={pageName} post={post} f={f} tpl={tpl} /></section>
          <section className="card flex items-center justify-between gap-3 p-4"><div><p className="text-sm font-bold">{t("bt.savepreset")}</p><p className="text-xs text-ink-soft">{t("bt.savepresethint")}</p></div><button type="button" className="btn btn-sm btn-ghost shrink-0" onClick={() => setPresetSheet(true)}><Icon n="star" size={16} />{t("c.save")}</button></section>
          {f.startMode === "now" && <p className="alert-warn">{t("bt.livewarn")}</p>}
        </div>
      )}

      {/* kb-hide: this bar steps aside while the keyboard is open so it cannot cover what is being typed */}
      <div className="kb-hide sticky bottom-[76px] z-20 -mx-1 flex gap-3 rounded-2xl bg-canvas/90 p-1 backdrop-blur md:static md:bg-transparent md:p-0 md:backdrop-blur-0">
        {step > 0 && <button className="btn btn-ghost flex-1" onClick={() => setStep(step - 1)}>{t("b.prev")}</button>}
        {step < 4
          ? <button className="btn btn-primary flex-[2]" disabled={!okStep} onClick={() => setStep(step + 1)}>{t("b.next")}<Icon n="chevron-right" size={18} /></button>
          : <button className="btn btn-primary flex-[2]" disabled={busy || !account} onClick={go}><Icon n="boost" size={18} />{busy ? t("b.working") : f.startMode === "now" ? t("b.go") : f.startMode === "schedule" ? t("bt.gosched") : t("bt.gopaused")}</button>}
      </div>

      <Sheet open={!!watch} onClose={() => setWatch(null)} title={t("pg.video")}>{watch && <div className="px-2 pb-3"><VideoPlayer page={f.pageId} post={watch} /></div>}</Sheet>

      <Sheet open={audSheet} onClose={() => setAudSheet(false)} title={t("bt.custom")}>
        <ul className="divide-y divide-line py-1">
          {((auds.data?.data || []) as any[]).length === 0 && <li className="px-3 py-6 text-center text-sm text-ink-mute">{t("au.empty")}</li>}
          {((auds.data?.data || []) as any[]).map((a: any) => (
            <li key={a.id} className="flex items-center gap-2.5 px-3 py-3">
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{a.name}</span>
              <button type="button" onClick={() => up({ audiences: toggle(f.audiences, a.id), excluded: f.excluded.filter((x) => x !== a.id) })} className={cx("min-h-[38px] rounded-full border px-3 text-xs font-bold", f.audiences.includes(a.id) ? "border-azure bg-azure text-white" : "border-line text-ink-soft")}>{t("bt.include")}</button>
              <button type="button" onClick={() => up({ excluded: toggle(f.excluded, a.id), audiences: f.audiences.filter((x) => x !== a.id) })} className={cx("min-h-[38px] rounded-full border px-3 text-xs font-bold", f.excluded.includes(a.id) ? "border-bad bg-bad text-white" : "border-line text-ink-soft")}>{t("bt.exclude")}</button>
            </li>
          ))}
        </ul>
        <div className="px-2 pb-2"><button className="btn btn-primary w-full" onClick={() => setAudSheet(false)}>{t("bt.done")}</button></div>
      </Sheet>

      <Sheet open={presetSheet} onClose={() => setPresetSheet(false)} title={t("bt.savepreset")}>
        <div className="space-y-4 px-2 pb-2 pt-1">
          <Field label={t("tp.name")}><input className="field" value={presetName} onChange={(e) => setPresetName(e.target.value)} placeholder={t("bt.presetph")} /></Field>
          <button className="btn btn-primary w-full" disabled={!presetName.trim()} onClick={savePreset}>{t("c.save")}</button>
        </div>
      </Sheet>
    </>
  );
}
