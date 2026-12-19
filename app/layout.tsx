import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";

const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const bn = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-bn", display: "swap" });

// Applies the saved light/dark choice before the page paints, so there is no white flash.
const THEME_BOOT = "try{var t=localStorage.getItem('reachora_theme')||'system';if(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}";

export const metadata: Metadata = { title: "Reachora | Facebook Ads Manager", description: "Create, manage and track your Facebook ads in one place.", icons: { icon: "/logo.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b1440" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en" suppressHydrationWarning className={`${sans.variable} ${bn.variable}`}><head><script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} /></head><body>{children}</body></html>);
}
