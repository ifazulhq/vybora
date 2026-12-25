import { LandingExperience } from "@/components/marketing/LandingExperience";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ entered?: string }>;
}) {
  const params = await searchParams;
  return <LandingExperience initialEntered={params.entered === "true"} />;
}
