import type { ServiceResult } from "@/types";
import { getSupabasePublicConfig } from "@/lib";

export interface DataBackendStatus {
  provider: "supabase";
  configured: boolean;
  readyForQueries: boolean;
}

/**
 * Stage 1 service boundary placeholder.
 * Live data clients will be wired here once the shared Supabase schema is finalized.
 */
export function getDataBackendStatus(): DataBackendStatus {
  const config = getSupabasePublicConfig();

  return {
    provider: "supabase",
    configured: config.isConfigured,
    readyForQueries: false,
  };
}

/**
 * Shared guard helper for future service modules prior to live database wiring.
 */
export function createNotConfiguredResult<T>(
  moduleName: string,
): ServiceResult<T> {
  return {
    ok: false,
    error: {
      code: "NOT_CONFIGURED",
      message: `${moduleName} service is not connected. Finalize the shared Supabase schema before enabling live queries.`,
    },
  };
}
