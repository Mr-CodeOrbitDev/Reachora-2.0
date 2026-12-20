import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import HomeView from "@/components/HomeView";

// Signed-in people go straight to the dashboard. Everyone else sees only the logo while Facebook's own login page opens.
// After logging out, or after a failed login, a button is shown instead of opening Facebook again by itself.
export const dynamic = "force-dynamic";
export default function Home({ searchParams }: { searchParams: { error?: string; loggedout?: string } }) {
  const signedIn = !!cookies().get("meta_token")?.value;
  if (signedIn && !searchParams.error) redirect("/dashboard");
  return <HomeView error={searchParams.error} signedIn={signedIn} auto={!signedIn && !searchParams.error && !searchParams.loggedout} />;
}
