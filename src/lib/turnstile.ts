import type { Config } from './config';

/** Verifica el token de Turnstile en servidor. Sin clave configurada no se exige. */
export async function verifyTurnstile(
  config: Config,
  token: FormDataEntryValue | null,
  ip: string | undefined,
): Promise<boolean> {
  if (!config.turnstileSecret) return true;
  if (typeof token !== 'string' || !token) return false;
  const body = new URLSearchParams({ secret: config.turnstileSecret, response: token });
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}
