import type { APIRoute } from 'astro';
import { SECTIONS } from '../data/types';
import { site } from '../config/site';
import { getSitemapEntries } from '../lib/db';

export const prerender = false;

const STATIC = ['/', '/encargos/', '/gift-cards/', '/como-comprar/', '/contacto/'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (path: string) => new URL(path, site.url).toString();

/** Sitemap con las páginas fijas, las tres secciones y cada producto activo (con su foto). */
export const GET: APIRoute = async () => {
  const products = await getSitemapEntries();
  const latest = products[0]?.updatedAt.slice(0, 10);

  const urls = [
    ...STATIC.map((p) => `<url><loc>${esc(abs(p))}</loc></url>`),
    ...SECTIONS.map((s) => `<url><loc>${esc(abs(`/catalogo/${s.id}/`))}</loc>${latest ? `<lastmod>${latest}</lastmod>` : ''}</url>`),
    ...products.map(
      (p) =>
        `<url><loc>${esc(abs(`/producto/${p.slug}/`))}</loc><lastmod>${p.updatedAt.slice(0, 10)}</lastmod>` +
        `<image:image><image:loc>${esc(abs(p.image))}</image:loc><image:title>${esc(p.name)}</image:title></image:image></url>`,
    ),
  ];

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
};
