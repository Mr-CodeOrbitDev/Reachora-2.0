// Texts of the Billing screen (English and Bangla).
export const BL: Record<"en" | "bn", Record<string, string>> = {
  en: {
    "hero.due": "Amount due", "hero.ofthr": "of your billing threshold", "hero.ofcap": "of your spend limit", "hero.none": "No threshold or spend limit is set",
    "thr.title": "Billing threshold", "thr.now": "Amount due now", "thr.of": "Threshold", "thr.left": "Left until the next automatic charge",
    "thr.eta": "At your 7-day pace, about", "thr.days": "days",
    "thr.none": "No billing threshold was found for this account. Meta sets it automatically from your payment history, and it grows as you pay on time.",
    "thr.desc": "Meta charges your payment method when the amount due reaches the threshold, or on your billing date, whichever comes first.",
    "pm.ending": "ending in", "pm.bin": "Card BIN", "pm.binnone": "Not saved", "pm.binadd": "Add BIN", "pm.binedit": "Edit",
    "pm.binhint": "Meta does not share the first digits of your card. Write the first 6 to 8 digits (the BIN) and a name here to remember which card is used. It stays on this phone. Never enter the full card number.",
    "pm.binlabel": "First 6 to 8 digits of the card", "pm.nick": "Card name (only you see it)", "pm.binbad": "Enter 6 to 8 digits", "pm.remove": "Remove",
    "pm.manage": "Add or change payment method", "pm.secure": "Cards can only be added on Meta's own secure page.", "pm.invoices": "Invoices and payment history",
    "lim.remove": "Remove limit", "lim.removed": "Spend limit removed", "lim.bad": "Enter an amount above zero",
    "pace.title": "Spending pace", "pace.avg": "Average per day (last 7 days)", "pace.limit": "Days until the spend limit is reached",
    "pace.nodata": "There was not enough spending in the last 7 days to estimate.",
    "info.title": "Account details", "info.id": "Ad account ID", "info.name": "Name", "info.business": "Business", "info.currency": "Currency", "info.tz": "Time zone",
    "info.type": "Payment type", "info.prepaid": "Prepaid", "info.postpaid": "Postpaid (pay after spending)", "info.created": "Created", "info.status": "Status",
    "info.mindaily": "Minimum daily budget", "info.reason": "Reason", "copy": "Copy", "copied": "Copied",
  },
  bn: {
    "hero.due": "বকেয়া বিল", "hero.ofthr": "বিলিং থ্রেশহোল্ডের", "hero.ofcap": "খরচের সীমার", "hero.none": "থ্রেশহোল্ড বা খরচের সীমা সেট করা নেই",
    "thr.title": "বিলিং থ্রেশহোল্ড", "thr.now": "এখন বকেয়া", "thr.of": "থ্রেশহোল্ড", "thr.left": "পরের অটো চার্জ পর্যন্ত বাকি",
    "thr.eta": "গত ৭ দিনের গতিতে প্রায়", "thr.days": "দিনে",
    "thr.none": "এই অ্যাকাউন্টে কোনো বিলিং থ্রেশহোল্ড পাওয়া যায়নি। Meta আপনার পেমেন্টের ইতিহাস দেখে এটা নিজে ঠিক করে, সময়মতো পরিশোধ করলে সীমা বাড়ে।",
    "thr.desc": "বকেয়া বিল থ্রেশহোল্ডে পৌঁছালে অথবা বিলিং তারিখ এলে (যেটা আগে হয়) Meta আপনার পেমেন্ট মেথড থেকে টাকা কাটে।",
    "pm.ending": "শেষ সংখ্যা", "pm.bin": "কার্ড BIN", "pm.binnone": "সেভ করা নেই", "pm.binadd": "BIN যোগ করুন", "pm.binedit": "বদলান",
    "pm.binhint": "Meta কার্ডের প্রথম সংখ্যাগুলো দেয় না। কোন কার্ড ব্যবহার হচ্ছে মনে রাখতে প্রথম ৬ থেকে ৮ সংখ্যা (BIN) আর একটা নাম এখানে লিখে রাখুন। এটা শুধু এই ফোনে থাকে। পুরো কার্ড নম্বর কখনো লিখবেন না।",
    "pm.binlabel": "কার্ডের প্রথম ৬ থেকে ৮ সংখ্যা", "pm.nick": "কার্ডের নাম (শুধু আপনি দেখবেন)", "pm.binbad": "৬ থেকে ৮ সংখ্যা দিন", "pm.remove": "মুছুন",
    "pm.manage": "পেমেন্ট মেথড যোগ বা বদলান", "pm.secure": "কার্ড শুধু Meta-র নিজস্ব নিরাপদ পেজে যোগ করা যায়।", "pm.invoices": "ইনভয়েস ও পেমেন্টের ইতিহাস",
    "lim.remove": "সীমা তুলে দিন", "lim.removed": "খরচের সীমা তুলে দেওয়া হয়েছে", "lim.bad": "শূন্যের বেশি একটা অঙ্ক দিন",
    "pace.title": "খরচের গতি", "pace.avg": "দৈনিক গড় (গত ৭ দিন)", "pace.limit": "খরচের সীমায় পৌঁছাতে বাকি দিন",
    "pace.nodata": "গত ৭ দিনে যথেষ্ট খরচ হয়নি, তাই আন্দাজ করা যাচ্ছে না।",
    "info.title": "অ্যাকাউন্টের তথ্য", "info.id": "অ্যাড অ্যাকাউন্ট আইডি", "info.name": "নাম", "info.business": "বিজনেস", "info.currency": "কারেন্সি", "info.tz": "টাইম জোন",
    "info.type": "পেমেন্টের ধরন", "info.prepaid": "প্রিপেইড", "info.postpaid": "পোস্টপেইড (খরচের পরে পরিশোধ)", "info.created": "তৈরি হয়েছে", "info.status": "অবস্থা",
    "info.mindaily": "সর্বনিম্ন দৈনিক বাজেট", "info.reason": "কারণ", "copy": "কপি", "copied": "কপি হয়েছে",
  },
};

// Ad account status codes from Meta: [English, Bangla, tone]
export const ACCOUNT_STATUS: Record<number, [string, string, "ok" | "bad" | "warn"]> = {
  1: ["Active", "সক্রিয়", "ok"], 2: ["Disabled", "বন্ধ করা হয়েছে", "bad"], 3: ["Payment overdue", "বকেয়া আছে", "bad"], 7: ["Under review", "রিভিউ চলছে", "warn"],
  8: ["Settling payment", "পেমেন্ট নিষ্পত্তি হচ্ছে", "warn"], 9: ["Grace period", "গ্রেস পিরিয়ড", "warn"], 100: ["Closing", "বন্ধ হচ্ছে", "bad"], 101: ["Closed", "বন্ধ", "bad"],
};
export const DISABLE_REASON: Record<number, [string, string]> = {
  1: ["Ads integrity policy", "বিজ্ঞাপন নীতি লঙ্ঘন"], 2: ["Intellectual property review", "মেধাস্বত্ব রিভিউ"], 3: ["Payment risk", "পেমেন্ট ঝুঁকি"], 4: ["Account shut down", "অ্যাকাউন্ট বন্ধ"],
  5: ["Ads review", "বিজ্ঞাপন রিভিউ"], 6: ["Business integrity", "বিজনেস যাচাই"], 7: ["Permanently closed", "স্থায়ীভাবে বন্ধ"], 8: ["Unused reseller account", "অব্যবহৃত রিসেলার অ্যাকাউন্ট"], 9: ["Unused account", "অব্যবহৃত অ্যাকাউন্ট"],
};
