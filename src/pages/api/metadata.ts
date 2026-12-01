import type { APIRoute } from 'astro';
import { getConfig } from '../../lib/config';
import { fetchMetadata } from '../../lib/metadata';
import { isHttpUrl } from '../../lib/validate';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

// Rellena nombre y descripción del formulario a partir del enlace de la app (S-05).
export const POST: APIRoute = async ({ request }) => {
  if (!getConfig().canSubmit) return json({ error: 'disabled' }, 503);

  let url = '';
  try {
    const body = (await request.json()) as { url?: unknown };
    url = typeof body.url === 'string' ? body.url.trim() : '';
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (!isHttpUrl(url) || url.length > 2048) {
    return json({ error: 'Pon el enlace completo, empezando por https://' }, 422);
  }

  try {
    const meta = await fetchMetadata(url);
    if (!meta.name && !meta.description && !meta.image) return json({ error: 'empty' }, 404);
    return json(meta);
  } catch {
    return json({ error: 'unreachable' }, 502);
  }
};
