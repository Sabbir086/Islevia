/**
 * Validates public Supabase client environment variables.
 * Never reads or exposes SUPABASE_SERVICE_ROLE_KEY in frontend code.
 */

export interface SupabasePublicEnv {
  readonly url: string;
  readonly publicKey: string;
}

export interface SupabaseEnvStatus {
  readonly configured: boolean;
  readonly env: SupabasePublicEnv | null;
  readonly missing: readonly string[];
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getSupabaseEnvStatus(): SupabaseEnvStatus {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const rawAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
  const rawPublishable =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";

  const publicKey = rawAnon || rawPublishable;
  const missing: string[] = [];

  if (!rawUrl || !isValidHttpUrl(rawUrl)) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL");
  }
  if (!publicKey) {
    missing.push(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)",
    );
  }

  if (missing.length > 0) {
    return {
      configured: false,
      env: null,
      missing,
    };
  }

  return {
    configured: true,
    env: {
      url: rawUrl,
      publicKey,
    },
    missing: [],
  };
}
