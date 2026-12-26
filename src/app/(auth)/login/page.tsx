import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/AuthForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign in with Google",
  description: "Sign in to your VYBORA account using Google.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; reason?: string }>;
}) {
  const params = await searchParams;
  return (
    <LoginForm
      configured={isSupabaseConfigured()}
      nextPath={params.next}
      initialError={params.error}
      reason={params.reason}
    />
  );
}
