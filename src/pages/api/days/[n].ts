import type { APIRoute } from 'astro';
import { DOORS, daysUntil, isDoorOpen } from '../../../lib/calendar';
import { currentDoorNow, hasPreview } from '../../../lib/clock';
import { getConfig } from '../../../lib/config';
import { getRepo } from '../../../lib/repo';

const json = (body: unknown, status: number, cache: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
  });

// Ficha de un día. Es la ÚNICA vía por la que sale el contenido de una puerta,
// y antes de su fecha (hora de Madrid) responde 403 sin ningún dato (M-02).
export const GET: APIRoute = async ({ params, cookies }) => {
  const config = getConfig();
  const day = Number(params.n);
  if (!Number.isInteger(day) || day < 1 || day > DOORS) {
    return json({ error: 'not_found' }, 404, 'no-store');
  }

  const preview = hasPreview(config, cookies);
  const current = currentDoorNow(config);
  if (!preview && !isDoorOpen(day, current)) {
    return json({ error: 'locked', daysUntil: daysUntil(day, current) }, 403, 'no-store');
  }

  const app = await getRepo().getApp(day);
  if (!app) return json({ error: 'empty' }, 404, 'no-store');

  // Las respuestas de vista previa no se cachean nunca en la CDN.
  return json(app, 200, preview ? 'private, no-store' : 'public, max-age=60, s-maxage=300');
};
