import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/AuthForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your VYBORA account and enter Neon Nexus.",
};

export default function SignupPage() {
  return <SignupForm configured={isSupabaseConfigured()} />;
}
