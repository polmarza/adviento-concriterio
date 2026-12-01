import { describe, expect, it } from 'vitest';
import { isValidSiteverify, verifyTurnstile } from '../../src/lib/turnstile';
import { getConfig } from '../../src/lib/config';

const hosts = new Set(['adviento.concriterio.blog']);

describe('isValidSiteverify', () => {
  it('exige éxito, la acción esperada y un dominio permitido', () => {
    expect(isValidSiteverify({ success: true, action: 'submit', hostname: 'adviento.concriterio.blog' }, 'submit', hosts)).toBe(true);
    expect(isValidSiteverify({ success: false, action: 'submit', hostname: 'adviento.concriterio.blog' }, 'submit', hosts)).toBe(false);
    expect(isValidSiteverify({ success: true, action: 'login', hostname: 'adviento.concriterio.blog' }, 'submit', hosts)).toBe(false);
    expect(isValidSiteverify({ success: true, action: 'submit', hostname: 'localhost' }, 'submit', hosts)).toBe(false);
    expect(isValidSiteverify({ success: true, action: 'submit' }, 'submit', hosts)).toBe(false);
  });
});

describe('verifyTurnstile falla cerrado', () => {
  const base = () => ({ ...getConfig(), turnstileSiteKey: 'site', turnstileSecret: 'secret', turnstileHostnames: hosts });

  it('sin Turnstile configurado no se exige (modo plantilla)', async () => {
    expect(await verifyTurnstile({ ...base(), turnstileSiteKey: undefined, turnstileSecret: undefined }, null, undefined)).toBe(true);
  });
  it('con site key pero sin secreto, rechaza', async () => {
    expect(await verifyTurnstile({ ...base(), turnstileSecret: undefined }, 'tok', undefined)).toBe(false);
  });
  it('sin dominios permitidos, rechaza', async () => {
    expect(await verifyTurnstile({ ...base(), turnstileHostnames: new Set() }, 'tok', undefined)).toBe(false);
  });
  it('sin token o con un token absurdo, rechaza sin llamar a Cloudflare', async () => {
    expect(await verifyTurnstile(base(), null, undefined)).toBe(false);
    expect(await verifyTurnstile(base(), 'x'.repeat(3000), undefined)).toBe(false);
  });
});
