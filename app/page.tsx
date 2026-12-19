import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import HomeView from "@/components/HomeView";

// Logged-in people go straight to the dashboard; the welcome page is only for people who are not connected yet.
export const dynamic = "force-dynamic";
export default function Home({ searchParams }: { searchParams: { error?: string } }) {
  if (!searchParams.error && cookies().get("meta_token")?.value) redirect("/dashboard");
  return <HomeView error={searchParams.error} />;
}
