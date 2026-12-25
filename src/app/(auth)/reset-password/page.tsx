import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/AuthForms";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your VYBORA account.",
};

export default function ResetPasswordPage() {
  return <ResetPasswordForm configured={isSupabaseConfigured()} />;
}
