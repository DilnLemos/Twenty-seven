import type { APIRoute } from 'astro';
import { site } from '../config/site';

export const prerender = false;

/** robots.txt: en *.workers.dev (despliegue temporal) bloquea todo; en el dominio real indexa todo salvo el admin y la API. */
export const GET: APIRoute = ({ url }) => {
  if (url.hostname.endsWith('.workers.dev')) return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const body = ['User-agent: *', 'Allow: /', 'Disallow: /admin/', 'Disallow: /api/', '', `Sitemap: ${new URL('/sitemap.xml', site.url)}`].join('\n');
  return new Response(`${body}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
