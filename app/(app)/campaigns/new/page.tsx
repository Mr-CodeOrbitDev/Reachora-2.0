"use client";
import { useState } from "react";
import Link from "next/link";
import { useAccount } from "@/components/Shell";
import { api, useApi, inp, btn, card, errc } from "@/lib/api";

const OBJ: [string, string][] = [["OUTCOME_TRAFFIC", "Traffic"], ["OUTCOME_AWARENESS", "Awareness"], ["OUTCOME_ENGAGEMENT", "Engagement"]];
const CTAS = ["LEARN_MORE", "SHOP_NOW", "SIGN_UP", "CONTACT_US", "GET_QUOTE", "BOOK_TRAVEL"];
const STEPS = ["Campaign", "Ad set", "Ad", "Review"];
const init = { cname: "", objective: "OUTCOME_TRAFFIC", dailyBudget: "", sname: "", countries: "US", ageMin: "18", ageMax: "65", gender: "all", startDate: "",
  aname: "", pageId: "", link: "", message: "", headline: "", cta: "LEARN_MORE", imageHash: "", imageUrl: "" };

export default function NewCampaign() {
  const { account, currency } = useAccount();
  const pages = useApi("/api/meta/pages");
  const [step, setStep] = useState(0);
  const [f, setF] = useState(init);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<any>(null);
  const set = (k: keyof typeof init) => (e: React.ChangeEvent<any>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const L = (label: string, children: React.ReactNode) => <label className="block space-y-1 text-sm"><span className="font-medium">{label}</span>{children}</label>;
  const T = (k: keyof typeof init, label: string, props: any = {}) => L(label, <input className={inp} value={f[k]} onChange={set(k)} {...props} />);
  const pageName = pages.data?.data?.find((p: any) => p.id === f.pageId)?.name || "Your page";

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
    <div className={card + " space-y-3 text-center"}>
      <h1 className="text-xl font-bold">Campaign created</h1>
      <p className="text-sm text-slate-600">Your campaign, ad set and ad are saved and paused. Turn them on from Tools when you are ready.</p>
      <Link href="/campaigns" className={btn + " inline-block"}>Back to campaigns</Link>
    </div>
  );

  return (
    <>
      <div><h1 className="text-2xl font-bold">Create campaign</h1>
        <div className="mt-3 grid grid-cols-4 gap-1.5">{STEPS.map((s, i) => <div key={s} className={`rounded-lg p-2 text-center text-xs font-medium ${i === step ? "bg-azure text-white" : i < step ? "bg-brand/20 text-navy" : "bg-slate-200 text-slate-500"}`}>{s}</div>)}</div>
      </div>
      {err && <p className={errc}>{err}</p>}
      <section className={card + " space-y-4"}>
        {step === 0 && <>
          {T("cname", "Campaign name")}
          {L("Objective", <select className={inp} value={f.objective} onChange={set("objective")}>{OBJ.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>)}
          {T("dailyBudget", `Daily budget (${currency})`, { type: "number", min: "1" })}
        </>}
        {step === 1 && <>
          {T("sname", "Ad set name")}
          {T("countries", "Countries (2-letter codes, comma separated)", { placeholder: "US, GB, BD" })}
          <div className="grid grid-cols-2 gap-3">{T("ageMin", "Minimum age", { type: "number", min: "18", max: "65" })}{T("ageMax", "Maximum age", { type: "number", min: "18", max: "65" })}</div>
          {L("Gender", <select className={inp} value={f.gender} onChange={set("gender")}><option value="all">All</option><option value="1">Men</option><option value="2">Women</option></select>)}
          {T("startDate", "Start date (optional)", { type: "datetime-local" })}
        </>}
        {step === 2 && <>
          {T("aname", "Ad name")}
          {L("Facebook page", <select className={inp} value={f.pageId} onChange={set("pageId")}><option value="">Select a page</option>{(pages.data?.data || []).map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
          {pages.error && <p className={errc}>{pages.error}</p>}
          {L("Image", <input type="file" accept="image/*" className={inp} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />)}
          {T("message", "Primary text")}{T("headline", "Headline")}
          {T("link", "Destination URL", { placeholder: "https://example.com" })}
          {L("Button", <select className={inp} value={f.cta} onChange={set("cta")}>{CTAS.map((c) => <option key={c} value={c}>{c.split("_").join(" ")}</option>)}</select>)}
          <div className="mx-auto w-full max-w-sm overflow-hidden rounded-xl border text-sm">
            <div className="p-3"><p className="font-semibold">{pageName}</p><p>{f.message || "Your primary text appears here"}</p></div>
            {f.imageUrl ? <img src={f.imageUrl} alt="" className="w-full" /> : <div className="grid h-44 place-items-center bg-slate-100 text-slate-400">Image preview</div>}
            <div className="flex items-center justify-between bg-slate-50 p-3"><span className="font-semibold">{f.headline || "Headline"}</span><span className="rounded bg-slate-200 px-3 py-1 text-xs">{f.cta.split("_").join(" ")}</span></div>
          </div>
        </>}
        {step === 3 && <dl className="space-y-2 text-sm">
          {[["Campaign", f.cname], ["Objective", OBJ.find((o) => o[0] === f.objective)?.[1]], ["Daily budget", `${f.dailyBudget} ${currency}`], ["Ad set", f.sname], ["Countries", f.countries],
            ["Age", `${f.ageMin} to ${f.ageMax}`], ["Page", pageName], ["Ad", f.aname], ["Link", f.link]].map(([k, v]) => <div key={k as string} className="flex justify-between gap-4 border-b pb-2"><dt className="text-slate-500">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>)}
          <p className="text-slate-500">Everything is created paused, so nothing is spent until you turn it on.</p>
        </dl>}
      </section>
      <div className="flex gap-3">
        {step > 0 && <button className="flex-1 rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold" onClick={() => setStep(step - 1)}>Back</button>}
        {step < 3 ? <button className={btn + " flex-1"} disabled={!ok || busy} onClick={() => setStep(step + 1)}>{busy ? "Uploading..." : "Next"}</button>
          : <button className={btn + " flex-1"} disabled={busy || !account} onClick={publish}>{busy ? "Publishing..." : "Publish campaign"}</button>}
      </div>
    </>
  );
}
