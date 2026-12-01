import { createHmac, timingSafeEqual } from 'node:crypto';

export type ReviewAction = 'approve' | 'reject';

/** Firma de un enlace de revisión: HMAC-SHA256 de "id:acción". */
export function signReview(secret: string, id: string, action: ReviewAction): string {
  return createHmac('sha256', secret).update(`${id}:${action}`).digest('base64url');
}

export function verifyReview(
  secret: string,
  id: string,
  action: string,
  sig: string,
): action is ReviewAction {
  if (action !== 'approve' && action !== 'reject') return false;
  const expected = Buffer.from(signReview(secret, id, action));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Comparación en tiempo constante para tokens (vista previa, cron). */
export function safeEqual(a: string | undefined, b: string | undefined): boolean {
  if (!a || !b) return false;
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
