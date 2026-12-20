import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import AuthLinkListener from "@/components/AuthLinkListener";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const bn = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-bn", display: "swap" });

// Applies the saved light/dark choice before the page paints, so there is no white flash.
const THEME_BOOT = "try{var t=localStorage.getItem('reachora_theme')||'system';if(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}";
// While someone is typing (keyboard open) the body gets "kb-open", so the bottom tab bar and the sticky Back/Next bar step aside and never cover what is being typed.
const KB_BOOT = "try{var T=/^(checkbox|radio|range|button|submit|file|color)$/;document.addEventListener('focusin',function(e){var n=e.target;if(n&&(n.tagName==='TEXTAREA'||(n.tagName==='INPUT'&&!T.test(n.type))))document.body.classList.add('kb-open')});document.addEventListener('focusout',function(){document.body.classList.remove('kb-open')})}catch(e){}";
// Extra room at the bottom on phones so the tab bar (and its raised Boost button) never hides the last item.
const CSS = "@media(max-width:767px){main{padding-bottom:calc(9.5rem + env(safe-area-inset-bottom))!important}}body.kb-open nav.fixed.bottom-0,body.kb-open .kb-hide{display:none!important}";

export const metadata: Metadata = { title: "Reachora | Facebook Ads Manager", description: "Create, manage and track your Facebook ads in one place.", icons: { icon: "/logo.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b1440" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" suppressHydrationWarning className={`${sans.variable} ${bn.variable}`}><head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT + KB_BOOT }} /><style dangerouslySetInnerHTML={{ __html: CSS }} /></head><body><AuthLinkListener />{children}</body></html>);
}
