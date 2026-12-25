import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Create account",
  description: "VYBORA sign-up visual shell (Phase 1 preview).",
};

export default function SignupPage() {
  return <AuthShell mode="signup" />;
}
