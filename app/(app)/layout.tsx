import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Shell from "@/components/Shell";
import BackHandler from "@/components/BackHandler";

// Not signed in: go to the start screen, which opens Facebook login. (No empty dashboard with errors.)
export const dynamic = "force-dynamic";
export default function AppLayout({ children }: { children: React.ReactNode }) {
  if (!cookies().get("meta_token")?.value) redirect("/");
  return <Shell><BackHandler />{children}</Shell>;
}
