import Shell from "@/components/Shell";
import BackHandler from "@/components/BackHandler";
export default function AppLayout({ children }: { children: React.ReactNode }) { return <Shell><BackHandler />{children}</Shell>; }
