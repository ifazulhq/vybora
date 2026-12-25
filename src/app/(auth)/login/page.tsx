import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Sign in",
  description: "VYBORA sign-in visual shell (Phase 1 preview).",
};

export default function LoginPage() {
  return <AuthShell mode="login" />;
}
