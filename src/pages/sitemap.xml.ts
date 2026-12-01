import type { APIRoute } from 'astro';
import { DOORS } from '../lib/calendar';
import { currentDoorNow } from '../lib/clock';
import { getConfig } from '../lib/config';

// Portada, formulario y solo las puertas ya abiertas: las futuras no se anuncian.
export const GET: APIRoute = () => {
  const config = getConfig();
  const current = currentDoorNow(config);
  const open = Math.min(current, DOORS);
  const urls = [
    { loc: `${config.siteUrl}/`, freq: 'daily', priority: '1.0' },
    ...(config.canSubmit ? [{ loc: `${config.siteUrl}/comparte`, freq: 'weekly', priority: '0.8' }] : []),
    ...Array.from({ length: open }, (_, i) => ({ loc: `${config.siteUrl}/dia/${i + 1}`, freq: 'weekly', priority: '0.6' })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=600' },
  });
};
