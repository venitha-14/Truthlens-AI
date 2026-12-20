// Central place that decides whether a given external integration should
// run against real credentials or fall back to a mock/demo implementation.
//
// Each check is independent: e.g. you can have real Supabase + OpenAI
// configured while email/WhatsApp remain unconfigured, and the app will
// use real data + AI but log/mock notifications instead of crashing.

export function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function hasOpenAIConfig(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function hasNewsApiConfig(): boolean {
  return Boolean(process.env.NEWS_API_KEY);
}

export function hasGNewsConfig(): boolean {
  return Boolean(process.env.GNEWS_API_KEY);
}

export function hasYouTubeConfig(): boolean {
  return Boolean(process.env.YOUTUBE_API_KEY);
}

export function hasResendConfig(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function hasWhatsAppConfig(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.WHATSAPP_BUSINESS_ACCOUNT_ID
  );
}

export function hasGoogleFactCheckConfig(): boolean {
  return Boolean(process.env.GOOGLE_FACTCHECK_API_KEY);
}

/**
 * Overall "is the whole app running in demo mode" flag — true whenever the
 * primary data store (Supabase) isn't configured. Individual services still
 * check their own specific flags above so that partial configuration
 * (e.g. real AI but no WhatsApp) degrades gracefully instead of an
 * all-or-nothing switch.
 */
export function isDemoMode(): boolean {
  return !hasSupabaseConfig();
}
