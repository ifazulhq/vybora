import { LandingExperience } from "@/components/marketing/LandingExperience";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ entered?: string }>;
}) {
  const params = await searchParams;
  let isAuthenticated = false;

  const supabase = await createClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
  }

  return (
    <LandingExperience
      initialEntered={params.entered === "true"}
      isAuthenticated={isAuthenticated}
    />
  );
}
