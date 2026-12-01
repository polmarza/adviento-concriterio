import { describe, expect, it } from 'vitest';
import { safeUrl, validateImage, validateSubmission } from '../../src/lib/validate';

function form(overrides: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    appName: 'Mi app',
    appUrl: 'https://miapp.dev',
    description: 'Una app para ordenar las ideas del día.',
    authorName: 'Ana',
    authorEmail: 'ana@example.com',
    consent: 'on',
  };
  for (const [k, v] of Object.entries({ ...base, ...overrides })) if (v !== '') f.set(k, v);
  return f;
}

describe('validateSubmission', () => {
  it('acepta una propuesta completa', () => {
    const { data, errors } = validateSubmission(form());
    expect(errors).toEqual({});
    expect(data?.appName).toBe('Mi app');
    expect(data?.category).toBeNull();
  });
  it('sin consentimiento no se guarda', () => {
    const { data, errors } = validateSubmission(form({ consent: '' }));
    expect(data).toBeNull();
    expect(errors.consent).toBeDefined();
  });
  it('exige URL http(s)', () => {
    expect(validateSubmission(form({ appUrl: 'miapp' })).errors.appUrl).toMatch(/https/);
    expect(validateSubmission(form({ appUrl: 'javascript:alert(1)' })).errors.appUrl).toBeDefined();
    expect(validateSubmission(form({ linkedin: 'ftp://x' })).errors.linkedin).toBeDefined();
  });
  it('limita la descripción y valida el email y la categoría', () => {
    expect(validateSubmission(form({ description: 'x'.repeat(241) })).errors.description).toBeDefined();
    expect(validateSubmission(form({ authorEmail: 'no-es-email' })).errors.authorEmail).toBeDefined();
    expect(validateSubmission(form({ category: 'Inventada' })).errors.category).toBeDefined();
  });
});

describe('safeUrl y validateImage', () => {
  it('safeUrl descarta esquemas peligrosos', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeUrl('https://ok.dev')).toBe('https://ok.dev');
  });
  it('validateImage', () => {
    expect(validateImage(null)).toBeNull();
    expect(validateImage(new File(['x'], 'a.txt', { type: 'text/plain' }))).toMatch(/PNG/);
    expect(validateImage(new File([new Uint8Array(3 * 1024 * 1024)], 'a.png', { type: 'image/png' }))).toMatch(/2 MB/);
    expect(validateImage(new File(['x'], 'a.png', { type: 'image/png' }))).toBeNull();
  });
});

import { sniffImageType } from '../../src/lib/validate';

describe('sniffImageType', () => {
  const bytes = (...b: number[]) => new Uint8Array([...b, ...new Array(12).fill(0)]).buffer;
  it('reconoce PNG, JPEG, GIF y WEBP por sus bytes', () => {
    expect(sniffImageType(bytes(0x89, 0x50, 0x4e, 0x47))).toBe('image/png');
    expect(sniffImageType(bytes(0xff, 0xd8, 0xff))).toBe('image/jpeg');
    expect(sniffImageType(new TextEncoder().encode('GIF89a........').buffer)).toBe('image/gif');
    expect(sniffImageType(new TextEncoder().encode('RIFF....WEBPVP8 ').buffer)).toBe('image/webp');
  });
  it('rechaza HTML o SVG disfrazados de imagen', () => {
    expect(sniffImageType(new TextEncoder().encode('<html><script>').buffer)).toBeNull();
    expect(sniffImageType(new TextEncoder().encode('<svg xmlns="ht').buffer)).toBeNull();
  });
});
