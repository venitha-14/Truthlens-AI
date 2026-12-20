import { createBrowserClient } from "@supabase/ssr";
import { hasSupabaseConfig } from "@/lib/demoMode";

/**
 * Browser-side Supabase client. Returns null when Supabase env vars are not
 * configured so callers can fall back to demo data instead of crashing.
 */
export function createClient() {
  if (!hasSupabaseConfig()) return null;

  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
