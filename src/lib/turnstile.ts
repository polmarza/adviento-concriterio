import type { Config } from './config';

/** Acción del widget del formulario; se comprueba también en el servidor. */
export const TURNSTILE_ACTION = 'submit';

export interface SiteverifyResult {
  success?: boolean;
  action?: string;
  hostname?: string;
}

/** Decide si un resultado de siteverify es válido para esta acción y estos dominios. */
export function isValidSiteverify(
  result: SiteverifyResult,
  expectedAction: string,
  hostnames: ReadonlySet<string>,
): boolean {
  return (
    result.success === true &&
    result.action === expectedAction &&
    typeof result.hostname === 'string' &&
    hostnames.has(result.hostname)
  );
}

/**
 * Verifica el token de Turnstile en el servidor.
 * - Sin Turnstile configurado (ni site key ni secreto): modo plantilla, no se exige.
 * - Configurado a medias o sin dominios permitidos: falla cerrado.
 */
export async function verifyTurnstile(
  config: Config,
  token: FormDataEntryValue | null,
  ip: string | undefined,
): Promise<boolean> {
  if (!config.turnstileSecret && !config.turnstileSiteKey) return true;
  if (!config.turnstileSecret || config.turnstileHostnames.size === 0) return false;
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) return false;

  const body = new URLSearchParams({ secret: config.turnstileSecret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    const result = (await res.json()) as SiteverifyResult;
    return isValidSiteverify(result, TURNSTILE_ACTION, config.turnstileHostnames);
  } catch {
    // Error de red o respuesta rara de siteverify: falla cerrado.
    return false;
  }
}
