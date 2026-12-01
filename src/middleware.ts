import { defineMiddleware } from 'astro:middleware';

// Cabeceras de seguridad básicas para todas las respuestas.
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  const h = response.headers;
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  h.set('X-Frame-Options', 'DENY');
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()');
  if (import.meta.env.PROD) h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  return response;
});
