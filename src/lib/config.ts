// Lectura de variables de entorno. Todas son opcionales: sin Supabase, el calendario
// arranca en "modo plantilla" con data/days.example.json y sin formulario.

const env = (key: string): string | undefined => {
  const value = process.env[key];
  return value && value.trim() !== '' ? value.trim() : undefined;
};

export function getConfig() {
  const supabaseUrl = env('SUPABASE_URL');
  const supabaseKey = env('SUPABASE_SERVICE_ROLE_KEY');
  const resendKey = env('RESEND_API_KEY');
  const adminEmail = env('ADMIN_EMAIL');
  const reviewSecret = env('REVIEW_SECRET');

  const hasDb = Boolean(supabaseUrl && supabaseKey);
  return {
    year: Number(env('CALENDAR_YEAR') ?? 2026),
    tz: env('CALENDAR_TZ') ?? 'Europe/Madrid',
    /** Solo en desarrollo: simula la fecha de hoy (AAAA-MM-DD). */
    fakeToday: import.meta.env.DEV ? env('CALENDAR_FAKE_TODAY') : undefined,
    siteUrl: (env('PUBLIC_SITE_URL') ?? 'http://localhost:4321').replace(/\/$/, ''),
    repoUrl: env('PUBLIC_REPO_URL') ?? 'https://github.com/polmarza/adviento-concriterio',
    supabaseUrl,
    supabaseKey,
    resendKey,
    mailFrom: env('MAIL_FROM') ?? 'Adviento Con Criterio <adviento@adviento.concriterio.blog>',
    adminEmail,
    reviewSecret,
    previewToken: env('PREVIEW_TOKEN'),
    cronSecret: env('CRON_SECRET'),
    turnstileSiteKey: env('PUBLIC_TURNSTILE_SITE_KEY'),
    turnstileSecret: env('TURNSTILE_SECRET_KEY'),
    /** Dominios del front aceptados en siteverify. En producción, nunca localhost. */
    turnstileHostnames: new Set(
      (env('TURNSTILE_HOSTNAMES') ?? '')
        .split(',')
        .map((h) => h.trim())
        .filter(Boolean),
    ),
    hasDb,
    /** El formulario solo se muestra si hay dónde guardar y cómo avisar. */
    canSubmit: hasDb && Boolean(resendKey && adminEmail && reviewSecret),
  };
}

export type Config = ReturnType<typeof getConfig>;
