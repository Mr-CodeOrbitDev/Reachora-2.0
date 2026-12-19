"use client";
import { useState } from "react";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { api, useApi, cx } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Field, Icon, PageHead, Picker, Steps } from "@/components/ui";

const CTAS = ["LEARN_MORE", "SHOP_NOW", "SIGN_UP", "CONTACT_US", "GET_QUOTE", "BOOK_TRAVEL"];
const init = { cname: "", objective: "OUTCOME_TRAFFIC", dailyBudget: "", sname: "", countries: "US", ageMin: "18", ageMax: "65", gender: "all", startDate: "",
  aname: "", pageId: "", link: "", message: "", headline: "", cta: "LEARN_MORE", imageHash: "", imageUrl: "" };
const nice = (c: string) => c.split("_").join(" ").toLowerCase().replace(/^./, (x) => x.toUpperCase());

export default function NewCampaign() {
  const { account, currency } = useAccount();
  const { t } = useI18n();
  const pages = useApi("/api/meta/pages");
  const [step, setStep] = useState(0);
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<any>(null);
  const set = (k: keyof typeof init) => (e: React.ChangeEvent<any>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const pick = (k: keyof typeof init) => (v: string) => setF((p) => ({ ...p, [k]: v }));
  const T = (k: keyof typeof init, label: string, props: any = {}) => <Field label={label}><input className="field" value={f[k]} onChange={set(k)} {...props} /></Field>;
  const pageName = pages.data?.data?.find((p: any) => p.id === f.pageId)?.name || t("n.yourpage");
  const OBJ: [string, string][] = [["OUTCOME_TRAFFIC", t("n.traffic")], ["OUTCOME_AWARENESS", t("n.awareness")], ["OUTCOME_ENGAGEMENT", t("n.engagement")]];
  const STEPS = [t("n.s1"), t("n.s2"), t("n.s3"), t("n.s4")];

  const ok = [
    f.cname && Number(f.dailyBudget) > 0,
    f.sname && f.countries.trim() && Number(f.ageMin) >= 18 && Number(f.ageMax) >= Number(f.ageMin),
    f.aname && f.pageId && /^https?:\/\//.test(f.link) && f.message && f.imageHash,
    true,
  ][step];

  async function upload(file: File) {
    setBusy(true); setErr("");
    try {
      const fd = new FormData(); fd.append("file", file); fd.append("account", account);
      const r = await api("/api/meta/images", undefined, fd);
      setF((p) => ({ ...p, imageHash: r.hash, imageUrl: URL.createObjectURL(file) }));
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  async function publish() {
    setBusy(true); setErr("");
    try {
      setDone(await api("/api/meta/publish", { account,
        campaign: { name: f.cname, objective: f.objective, dailyBudget: f.dailyBudget },
        adset: { name: f.sname, countries: f.countries.split(",").map((s) => s.trim().toUpperCase()).filter(Boolean), ageMin: f.ageMin, ageMax: f.ageMax, gender: f.gender, startDate: f.startDate },
        ad: { name: f.aname, pageId: f.pageId, link: f.link, message: f.message, headline: f.headline, cta: f.cta, imageHash: f.imageHash } }));
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }

  if (done) return (
    <div className="card mx-auto mt-6 max-w-md space-y-4 p-8 text-center">
      <span className="check-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/10 text-ok"><Icon n="check" size={32} /></span>
      <h1 className="text-xl font-bold">{t("n.done")}</h1>
      <p className="text-sm leading-relaxed text-ink-soft">{t("n.donetxt")}</p>
      <Link href="/campaigns" className="btn btn-primary w-full">{t("b.back")}</Link>
    </div>
  );

  const review: [string, string | undefined][] = [
    [t("n.rcamp"), f.cname], [t("n.robj"), OBJ.find((o) => o[0] === f.objective)?.[1]], [t("n.rdaily"), `${f.dailyBudget} ${currency}`], [t("n.rset"), f.sname],
    [t("n.rcountries"), f.countries], [t("n.rage"), `${f.ageMin} ${t("age.to")} ${f.ageMax}`], [t("n.rpage"), pageName], [t("n.rad"), f.aname], [t("n.rlink"), f.link],
  ];

  return (
    <>
      <PageHead title={t("n.title")} back={<Link href="/campaigns" className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-azure"><Icon n="back" size={18} />{t("d.back")}</Link>} />
      <div className="card px-2 py-4"><Steps items={STEPS} current={step} /></div>
      {err && <p className="alert-bad">{err}</p>}

      <section key={step} className="card animate-rise space-y-5 p-5">
        {step === 0 && <>
          {T("cname", t("n.cname"))}
          <Field label={t("n.objective")}><Picker value={f.objective} onChange={pick("objective")} options={OBJ.map(([value, label]) => ({ value, label }))} placeholder="" title={t("n.objective")} /></Field>
          {T("dailyBudget", `${t("n.daily")} (${currency})`, { type: "number", min: "1", inputMode: "decimal" })}
        </>}
        {step === 1 && <>
          {T("sname", t("n.sname"))}
          {T("countries", t("b.countries"), { placeholder: "US, GB, BD", autoCapitalize: "characters" })}
          <div className="grid grid-cols-2 gap-3">{T("ageMin", t("b.agemin"), { type: "number", min: "18", max: "65", inputMode: "numeric" })}{T("ageMax", t("b.agemax"), { type: "number", min: "18", max: "65", inputMode: "numeric" })}</div>
          <Field label={t("b.gender")}><Picker value={f.gender} onChange={pick("gender")} options={[{ value: "all", label: t("b.all") }, { value: "1", label: t("b.men") }, { value: "2", label: t("b.women") }]} placeholder="" title={t("b.gender")} /></Field>
          {T("startDate", t("n.start"), { type: "datetime-local" })}
        </>}
        {step === 2 && <>
          {T("aname", t("n.aname"))}
          <Field label={t("b.page")}><Picker value={f.pageId} onChange={pick("pageId")} options={((pages.data?.data || []) as any[]).map((p: any) => ({ value: p.id, label: p.name }))} placeholder={t("b.choose")} title={t("b.page")} /></Field>
          {pages.error && <p className="alert-bad">{pages.error}</p>}
          <div>
            <span className="label">{t("n.image")}</span>
            <label className={cx("flex min-h-[96px] cursor-pointer items-center justify-center gap-3 rounded-ctl border-2 border-dashed px-4 py-5 text-sm font-semibold transition-colors", f.imageHash ? "border-ok/40 bg-ok/5 text-[#067647]" : "border-line text-ink-soft hover:border-azure hover:text-azure")}>
              {f.imageUrl ? <img src={f.imageUrl} alt="" className="h-14 w-14 rounded-xl object-cover" /> : <Icon n="upload" size={22} />}
              {busy ? t("n.uploading") : f.imageHash ? t("n.uploaded") : t("n.upload")}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          </div>
          <Field label={t("n.text")}><textarea className="field" rows={3} value={f.message} onChange={set("message")} /></Field>
          {T("headline", t("n.headline"))}
          {T("link", t("n.url"), { placeholder: "https://example.com", inputMode: "url", autoCapitalize: "none" })}
          <Field label={t("n.button")}><Picker value={f.cta} onChange={pick("cta")} options={CTAS.map((c) => ({ value: c, label: nice(c) }))} placeholder="" title={t("n.button")} /></Field>
          <div>
            <span className="label">{t("n.preview")}</span>
            <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-line text-sm">
              <div className="p-3"><p className="font-bold">{pageName}</p><p className="mt-0.5 break-words text-ink-soft">{f.message || t("n.previewtxt")}</p></div>
              {f.imageUrl ? <img src={f.imageUrl} alt="" className="w-full" /> : <div className="grid h-44 place-items-center bg-canvas text-ink-mute">{t("n.imgprev")}</div>}
              <div className="flex items-center justify-between gap-3 bg-canvas p-3"><span className="min-w-0 truncate font-bold">{f.headline || t("n.headprev")}</span><span className="shrink-0 rounded-lg bg-line px-3 py-1.5 text-xs font-semibold">{nice(f.cta)}</span></div>
            </div>
          </div>
        </>}
        {step === 3 && <>
          <dl className="space-y-3 text-sm">
            {review.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line pb-3 last:border-0"><dt className="text-ink-soft">{k}</dt><dd className="break-all text-right font-semibold">{v}</dd></div>)}
          </dl>
          <p className="alert-ok">{t("n.paused")}</p>
        </>}
      </section>

      <div className="sticky bottom-[76px] z-20 -mx-1 flex gap-3 rounded-2xl bg-canvas/90 p-1 backdrop-blur md:static md:bg-transparent md:p-0 md:backdrop-blur-0">
        {step > 0 && <button className="btn btn-ghost flex-1" onClick={() => setStep(step - 1)}>{t("b.prev")}</button>}
        {step < 3 ? <button className="btn btn-primary flex-[2]" disabled={!ok || busy} onClick={() => setStep(step + 1)}>{busy ? t("n.uploading") : t("b.next")}<Icon n="chevron-right" size={18} /></button>
          : <button className="btn btn-primary flex-[2]" disabled={busy || !account} onClick={publish}>{busy ? t("n.publishing") : t("n.publish")}</button>}
      </div>
    </>
  );
}
