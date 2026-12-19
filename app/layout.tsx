import "./globals.css";
import type { Metadata, Viewport } from "next";
export const metadata: Metadata = { title: "Reachora | Facebook Ads Manager", description: "Create, manage and track your Facebook ads in one place.", icons: { icon: "/logo.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
