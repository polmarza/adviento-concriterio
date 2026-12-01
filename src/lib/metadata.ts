// Lee el nombre y la descripción de una web a partir de sus metadatos, para
// rellenar el formulario. El navegador no puede pedir otra web por CORS, así que
// la petición la hace el servidor, con salvaguardas para no poder usarse contra
// direcciones internas (SSRF).
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { LIMITS, sniffImageType } from './validate';

export interface PageMetadata {
  name: string | null;
  description: string | null;
  /** og:image (o twitter:image) como URL absoluta http(s). */
  image: string | null;
}

const MAX_BYTES = 512 * 1024;
const TIMEOUT_MS = 6000;
const MAX_REDIRECTS = 3;

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  '#39': "'",
};

function decode(value: string): string {
  return value
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (match, code: string) => {
      const lower = code.toLowerCase();
      if (ENTITIES[lower]) return ENTITIES[lower]!;
      if (lower.startsWith('#x')) return String.fromCodePoint(parseInt(lower.slice(2), 16));
      if (lower.startsWith('#')) return String.fromCodePoint(parseInt(lower.slice(1), 10));
      return match;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(tag: string, name: string): string | null {
  const match = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return match ? (match[2] ?? match[3] ?? match[4] ?? null) : null;
}

function clip(value: string | null, max: number): string | null {
  if (!value) return null;
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

function absoluteImage(value: string | undefined, base: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Saca nombre, descripción e imagen del HTML de una página. */
export function parseMetadata(html: string, baseUrl?: string): PageMetadata {
  const head = html.slice(0, MAX_BYTES);
  const metas: Record<string, string> = {};
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (attr(tag, 'property') ?? attr(tag, 'name'))?.toLowerCase();
    const content = attr(tag, 'content');
    if (key && content && !(key in metas)) metas[key] = decode(content);
  }
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head);
  const title = titleTag ? decode(titleTag[1]!) : null;

  let name = metas['og:site_name'] || metas['application-name'] || metas['og:title'] || title || null;
  // "Mi app | Lo que hace" → "Mi app"
  if (name && name.length > 30) {
    const first = name.split(/\s+[|·–—-]\s+/)[0];
    if (first && first.length >= 2) name = first;
  }
  const description =
    metas['og:description'] || metas['description'] || metas['twitter:description'] || null;

  const image = absoluteImage(
    metas['og:image:secure_url'] || metas['og:image'] || metas['og:image:url'] || metas['twitter:image'] || metas['twitter:image:src'],
    baseUrl,
  );

  return {
    name: clip(name, LIMITS.appName),
    description: clip(description, LIMITS.description),
    image: image && image.length <= 2048 ? image : null,
  };
}

/** true si la IP es privada, local o reservada. */
export function isPrivateIp(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number) as [number, number];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  if (v6 === '::' || v6 === '::1') return true;
  if (v6.startsWith('::ffff:')) return isPrivateIp(v6.slice(7));
  return /^(fc|fd|fe[89ab])/.test(v6);
}

async function assertPublicHost(url: URL): Promise<void> {
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('protocol');
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('port');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (addresses.length === 0 || addresses.some((a) => isPrivateIp(a.address))) {
    throw new Error('private');
  }
}

async function readBytes(res: Response, max: number): Promise<Buffer> {
  const reader = res.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size <= max) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel().catch(() => {});
  return Buffer.concat(chunks);
}

/** fetch que sigue redirecciones a mano comprobando que cada salto va a una IP pública. */
async function guardedFetch(raw: string, accept: string, timeoutMs: number): Promise<{ res: Response; url: URL }> {
  let url = new URL(raw);
  const signal = AbortSignal.timeout(timeoutMs);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(url);
    const res = await fetch(url, {
      redirect: 'manual',
      signal,
      headers: { 'User-Agent': 'AdvientoBot/1.0 (+metadatos para el formulario)', Accept: accept },
    });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) throw new Error('redirect');
      url = new URL(location, url);
      continue;
    }
    if (!res.ok) throw new Error(`status ${res.status}`);
    return { res, url };
  }
  throw new Error('too many redirects');
}

/** Descarga la página (con límites) y devuelve sus metadatos. */
export async function fetchMetadata(raw: string): Promise<PageMetadata> {
  const { res, url } = await guardedFetch(raw, 'text/html,application/xhtml+xml', TIMEOUT_MS);
  const type = res.headers.get('content-type') ?? '';
  if (!type.includes('html')) throw new Error('not html');
  const bytes = await readBytes(res, MAX_BYTES);
  return parseMetadata(new TextDecoder().decode(bytes.subarray(0, MAX_BYTES)), url.toString());
}

export const MAX_REMOTE_IMAGE_BYTES = 5 * 1024 * 1024;
const REMOTE_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

/** Descarga una imagen remota (og:image o captura) con las mismas salvaguardas. */
export async function fetchPublicImage(raw: string, timeoutMs = 8000): Promise<{ bytes: ArrayBuffer; type: string }> {
  const { res } = await guardedFetch(raw, 'image/*', timeoutMs);
  const type = (res.headers.get('content-type') ?? '').split(';')[0]!.trim().toLowerCase();
  if (!REMOTE_IMAGE_TYPES.includes(type)) throw new Error('not image');
  const bytes = await readBytes(res, MAX_REMOTE_IMAGE_BYTES);
  if (bytes.byteLength > MAX_REMOTE_IMAGE_BYTES) throw new Error('too big');
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  // El tipo se decide por los bytes, no por lo que diga el servidor remoto.
  const real = sniffImageType(buffer);
  if (!real) throw new Error('not image');
  return { bytes: buffer, type: real };
}
