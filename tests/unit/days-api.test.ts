// M-02: el contenido de una puerta solo sale por /api/days/N y no antes de su día.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GET } from '../../src/pages/api/days/[n]';

const cookies = (value?: string) => ({ get: () => (value ? { value } : undefined) });
const call = (n: string, cookie?: string) =>
  GET({ params: { n }, cookies: cookies(cookie) } as never) as Promise<Response>;

describe('GET /api/days/[n]', () => {
  beforeEach(() => {
    delete process.env.SUPABASE_URL;
    process.env.CALENDAR_FAKE_TODAY = '2026-12-07';
    process.env.PREVIEW_TOKEN = 'token-previo';
  });
  afterEach(() => {
    delete process.env.CALENDAR_FAKE_TODAY;
    delete process.env.PREVIEW_TOKEN;
  });

  it('devuelve la app de hoy y de días pasados', async () => {
    const res = await call('7');
    expect(res.status).toBe(200);
    expect((await res.json()).name).toBe('App de ejemplo 7');
    expect((await call('1')).status).toBe(200);
  });

  it('responde 403 sin datos para un día futuro', async () => {
    const res = await call('8');
    expect(res.status).toBe(403);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const body = await res.text();
    expect(body).not.toContain('App de ejemplo');
    expect(JSON.parse(body)).toEqual({ error: 'locked', daysUntil: 1 });
  });

  it('con el token de vista previa abre días futuros sin cachear', async () => {
    const res = await call('20', 'token-previo');
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('private, no-store');
    expect((await call('20', 'otro')).status).toBe(403);
  });

  it('404 para días fuera de rango', async () => {
    expect((await call('0')).status).toBe(404);
    expect((await call('25')).status).toBe(404);
    expect((await call('abc')).status).toBe(404);
  });
});
