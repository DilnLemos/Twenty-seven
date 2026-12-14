import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const prerender = false;

/** Mientras `site.isPrototype` sea true se bloquea todo; al publicar basta con ponerlo en false. */
export const GET: APIRoute = () => {
  const body = site.isPrototype
    ? ['User-agent: *', '# Prototipo con datos de prueba: no indexar.', 'Disallow: /'].join('\n')
    : ['User-agent: *', 'Allow: /', 'Disallow: /admin/', 'Disallow: /api/', '', `Sitemap: ${new URL('/sitemap.xml', site.url)}`].join('\n');
  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
