import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const prerender = false;

/** robots.txt de producción: indexa todo salvo el admin y la API. */
export const GET: APIRoute = () => {
  const body = ['User-agent: *', 'Allow: /', 'Disallow: /admin/', 'Disallow: /api/', '', `Sitemap: ${new URL('/sitemap.xml', site.url)}`].join('\n');
  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
