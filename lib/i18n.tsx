"use client";
import { createContext, useContext, useEffect, useState } from "react";
type Lang = "en" | "bn";
const D: Record<Lang, Record<string, string>> = {
  en: {
    "nav.dashboard": "Dashboard", "nav.campaigns": "Campaigns", "nav.boost": "Boost post", "nav.audiences": "Audiences", "nav.creatives": "Creatives",
    "nav.reports": "Reports", "nav.billing": "Billing", "nav.tools": "Tools", "nav.settings": "Settings", "nav.support": "Support", "nav.logout": "Log out",
    "offline": "No internet connection", "refreshing": "Refreshing...", "connect": "Connect your Meta account", "noacc": "No ad account", "loading": "Loading...",
    "dash.sub": "All-time performance for the selected ad account.", "dash.total": "Total campaign budget", "dash.usedof": "of your budget is used",
    "dash.top": "Top campaigns by spend", "dash.all": "See all",
    "dash.note": "Total budget = daily budget x the number of days the campaign is scheduled (or the lifetime budget). If no end date is set, days since the start are counted.",
    "camp.sub": "All campaigns in the selected ad account.", "camp.create": "Create campaign",
    "c.used": "Used", "c.remaining": "Remaining", "c.daily": "Daily budget", "c.total": "Total budget", "c.days": "days", "c.sofar": "so far", "c.page": "Page",
    "c.noimg": "No image", "c.pause": "Pause", "c.resume": "Resume", "c.editbudget": "Edit budget", "c.extend": "Extend", "c.details": "Details", "c.save": "Save",
    "c.cancel": "Cancel", "c.newdaily": "New daily budget", "c.newtotal": "New total budget", "c.adddays": "Add days", "c.setdays": "End after (days from now)",
    "c.pct": "used", "c.empty": "No campaigns yet. Create your first campaign or boost a post to get started.",
    "b.title": "Boost a post", "b.sub": "Pick a page and a post, set the budget and days, and promote it.", "b.page": "Facebook page", "b.choose": "Select a page",
    "b.posts": "Choose a post", "b.noposts": "No posts found on this page.", "b.photo": "(photo post)", "b.daily": "Daily budget", "b.days": "Number of days",
    "b.total": "Total budget", "b.countries": "Countries (2-letter codes, comma separated)", "b.agemin": "Minimum age", "b.agemax": "Maximum age", "b.gender": "Gender",
    "b.all": "All", "b.men": "Men", "b.women": "Women", "b.startnow": "Start immediately (money will be spent)", "b.go": "Boost post", "b.working": "Boosting...",
    "b.done": "Post boosted", "b.donepaused": "The campaign is created but paused. Open it from Campaigns and press Resume when you are ready.",
    "b.donelive": "The campaign is created and set to run. Meta may review the ad first.", "b.back": "Back to campaigns", "b.next": "Next", "b.prev": "Back",
    "d.title": "Campaign details", "d.reach": "Reach", "d.impr": "Impressions", "d.clicks": "Clicks", "d.ctr": "CTR", "d.cpc": "Avg. CPC", "d.msgs": "Messages started",
    "d.daily": "Daily spend, last 30 days", "d.ads": "Ads", "d.noads": "No ads found.", "d.back": "All campaigns", "d.nospend": "No spend in this period.",
    "a.title": "Alerts", "a.budget": "Budget almost used", "a.done": "Budget fully used", "a.rejected": "Ad needs attention", "a.account": "Ad account is not active",
    "s.lang": "Language", "s.rate": "USD to BDT rate (1 dollar = how many taka)",
  },
  bn: {
    "nav.dashboard": "ড্যাশবোর্ড", "nav.campaigns": "ক্যাম্পেইন", "nav.boost": "পোস্ট বুস্ট", "nav.audiences": "অডিয়েন্স", "nav.creatives": "ক্রিয়েটিভ",
    "nav.reports": "রিপোর্ট", "nav.billing": "বিলিং", "nav.tools": "টুলস", "nav.settings": "সেটিংস", "nav.support": "সাপোর্ট", "nav.logout": "লগ আউট",
    "offline": "ইন্টারনেট সংযোগ নেই", "refreshing": "রিফ্রেশ হচ্ছে...", "connect": "আপনার Meta অ্যাকাউন্ট সংযুক্ত করুন", "noacc": "কোনো অ্যাড অ্যাকাউন্ট নেই", "loading": "লোড হচ্ছে...",
    "dash.sub": "নির্বাচিত অ্যাড অ্যাকাউন্টের এখন পর্যন্ত সব হিসাব।", "dash.total": "মোট ক্যাম্পেইন বাজেট", "dash.usedof": "বাজেট ব্যবহার হয়েছে",
    "dash.top": "সবচেয়ে বেশি খরচের ক্যাম্পেইন", "dash.all": "সব দেখুন",
    "dash.note": "মোট বাজেট = দৈনিক বাজেট x ক্যাম্পেইন যতদিন চলার জন্য সেট করা (অথবা লাইফটাইম বাজেট)। শেষ তারিখ না থাকলে শুরু থেকে আজ পর্যন্ত দিন গোনা হয়।",
    "camp.sub": "নির্বাচিত অ্যাড অ্যাকাউন্টের সব ক্যাম্পেইন।", "camp.create": "ক্যাম্পেইন তৈরি",
    "c.used": "ব্যবহার হয়েছে", "c.remaining": "বাকি আছে", "c.daily": "দৈনিক বাজেট", "c.total": "মোট বাজেট", "c.days": "দিন", "c.sofar": "এখন পর্যন্ত", "c.page": "পেজ",
    "c.noimg": "ছবি নেই", "c.pause": "বন্ধ করুন", "c.resume": "চালু করুন", "c.editbudget": "বাজেট বদলান", "c.extend": "মেয়াদ বাড়ান", "c.details": "বিস্তারিত", "c.save": "সেভ",
    "c.cancel": "বাতিল", "c.newdaily": "নতুন দৈনিক বাজেট", "c.newtotal": "নতুন মোট বাজেট", "c.adddays": "কত দিন বাড়াবেন", "c.setdays": "আজ থেকে কত দিন পর শেষ হবে",
    "c.pct": "ব্যবহার", "c.empty": "এখনো কোনো ক্যাম্পেইন নেই। প্রথম ক্যাম্পেইন তৈরি করুন বা একটি পোস্ট বুস্ট করুন।",
    "b.title": "পোস্ট বুস্ট করুন", "b.sub": "পেজ ও পোস্ট বেছে বাজেট আর দিন ঠিক করে প্রমোট করুন।", "b.page": "ফেসবুক পেজ", "b.choose": "পেজ বেছে নিন",
    "b.posts": "পোস্ট বেছে নিন", "b.noposts": "এই পেজে কোনো পোস্ট পাওয়া যায়নি।", "b.photo": "(ছবির পোস্ট)", "b.daily": "দৈনিক বাজেট", "b.days": "কত দিন চলবে",
    "b.total": "মোট বাজেট", "b.countries": "দেশ (২ অক্ষরের কোড, কমা দিয়ে)", "b.agemin": "সর্বনিম্ন বয়স", "b.agemax": "সর্বোচ্চ বয়স", "b.gender": "লিঙ্গ",
    "b.all": "সবাই", "b.men": "পুরুষ", "b.women": "নারী", "b.startnow": "এখনই চালু করুন (টাকা খরচ হবে)", "b.go": "বুস্ট করুন", "b.working": "বুস্ট হচ্ছে...",
    "b.done": "পোস্ট বুস্ট হয়েছে", "b.donepaused": "ক্যাম্পেইন তৈরি হয়েছে কিন্তু বন্ধ আছে। প্রস্তুত হলে ক্যাম্পেইন পেজ থেকে চালু করুন।",
    "b.donelive": "ক্যাম্পেইন তৈরি হয়েছে ও চালু হবে। Meta আগে অ্যাডটি রিভিউ করতে পারে।", "b.back": "ক্যাম্পেইনে ফিরুন", "b.next": "পরের ধাপ", "b.prev": "পিছনে",
    "d.title": "ক্যাম্পেইনের বিস্তারিত", "d.reach": "রিচ", "d.impr": "ইম্প্রেশন", "d.clicks": "ক্লিক", "d.ctr": "CTR", "d.cpc": "গড় CPC", "d.msgs": "মেসেজ শুরু হয়েছে",
    "d.daily": "দৈনিক খরচ, শেষ ৩০ দিন", "d.ads": "অ্যাড", "d.noads": "কোনো অ্যাড পাওয়া যায়নি।", "d.back": "সব ক্যাম্পেইন", "d.nospend": "এই সময়ে কোনো খরচ হয়নি।",
    "a.title": "সতর্কতা", "a.budget": "বাজেট প্রায় শেষ", "a.done": "বাজেট পুরো শেষ", "a.rejected": "অ্যাডে সমস্যা আছে", "a.account": "অ্যাড অ্যাকাউন্ট চালু নেই",
    "s.lang": "ভাষা", "s.rate": "ডলার থেকে টাকার রেট (১ ডলার = কত টাকা)",
  },
};
type Ctx = { lang: Lang; setLang: (l: Lang) => void; rate: number; setRate: (n: number) => void; t: (k: string) => string };
const I = createContext<Ctx>({ lang: "en", setLang: () => {}, rate: 120, setRate: () => {}, t: (k) => D.en[k] || k });
export const useI18n = () => useContext(I);
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setL] = useState<Lang>("en");
  const [rate, setR] = useState(120);
  useEffect(() => {
    try {
      const l = localStorage.getItem("reachora_lang"); if (l === "bn" || l === "en") setL(l);
      const r = Number(localStorage.getItem("reachora_rate")); if (r > 0) setR(r);
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setL(l); try { localStorage.setItem("reachora_lang", l); } catch {} };
  const setRate = (n: number) => { setR(n); try { if (n > 0) localStorage.setItem("reachora_rate", String(n)); } catch {} };
  const t = (k: string) => D[lang][k] || D.en[k] || k;
  return <I.Provider value={{ lang, setLang, rate, setRate, t }}>{children}</I.Provider>;
}
