import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/AuthForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign up with Google",
  description: "Create your VYBORA account with Google and enter Neon Nexus.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <SignupForm
      configured={isSupabaseConfigured()}
      nextPath={params.next}
    />
  );
}
