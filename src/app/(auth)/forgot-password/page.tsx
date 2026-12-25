import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a password reset link for your VYBORA account.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm configured={isSupabaseConfigured()} />;
}
