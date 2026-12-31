export interface SupabasePublicConfig {
  url: string | null;
  anonKey: string | null;
  isConfigured: boolean;
}

/**
 * Reads public environment placeholders reserved for future Supabase integration.
 * No credentials are hardcoded and no client connection is initialized in Stage 1.
 */
export function getSupabasePublicConfig(): SupabasePublicConfig {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;

  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}
