import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

/** Acepta /fotos/p/<id>.webp y /fotos/p/<id>/<nombre>.webp: el nombre solo sirve para el SEO. */
const KEY = /^p\/([0-9a-f-]{36})(?:\/[a-z0-9-]{1,80})?\.(webp|jpg|png)$/;

/** Sirve las fotos de producto guardadas en KV. Las claves son únicas: se pueden cachear para siempre. */
export const GET: APIRoute = async ({ params }) => {
  const m = KEY.exec(params.key ?? '');
  if (!m) return new Response(null, { status: 404 });
  const body = await env.PHOTOS.get(`p/${m[1]}.${m[2]}`, { type: 'stream', cacheTtl: 86400 });
  if (!body) return new Response(null, { status: 404 });
  return new Response(body, {
    headers: {
      'Content-Type': { webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' }[m[2]!]!,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
