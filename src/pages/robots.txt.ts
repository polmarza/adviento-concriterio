import type { APIRoute } from 'astro';
import { getConfig } from '../lib/config';

export const GET: APIRoute = () => {
  const { siteUrl } = getConfig();
  const body = ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /revisar', '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
};
