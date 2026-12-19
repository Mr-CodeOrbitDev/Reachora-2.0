import HomeView from "@/components/HomeView";
export default function Home({ searchParams }: { searchParams: { error?: string } }) {
  return <HomeView error={searchParams.error} />;
}
