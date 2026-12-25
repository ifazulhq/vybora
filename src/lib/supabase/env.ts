export interface SupabasePublicConfig {
  url: string;
  anonKey: string;
}

const PLACEHOLDER_MARKERS = [
  "your-project-ref",
  "your-supabase-anon-key",
  "your-supabase-publishable-key",
];

/**
 * Safely reads public Supabase credentials without crashing when .env.local
 * has not been populated yet. Supports both the current publishable key
 * (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) and legacy anon key
 * (`NEXT_PUBLIC_SUPABASE_ANON_KEY`).
 */
export function getSupabasePublicConfig(): SupabasePublicConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) return null;
  if (PLACEHOLDER_MARKERS.some((marker) => url.includes(marker) || anonKey.includes(marker))) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicConfig() !== null;
}

export function getAppUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:3000";
}
