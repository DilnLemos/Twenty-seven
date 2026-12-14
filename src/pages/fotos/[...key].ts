import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

/** Acepta /fotos/p/<id>.webp y /fotos/p/<id>/<nombre>.webp: el nombre solo sirve para el SEO. */
const KEY = /^p\/([0-9a-f-]{36})(?:\/[a-z0-9-]{1,80})?\.(webp|jpg|png)$/;

/** Sirve las fotos de producto guardadas en R2. Las claves son únicas: se pueden cachear para siempre. */
export const GET: APIRoute = async ({ params }) => {
  const m = KEY.exec(params.key ?? '');
  if (!m) return new Response(null, { status: 404 });
  const obj = await env.PHOTOS.get(`p/${m[1]}.${m[2]}`);
  if (!obj) return new Response(null, { status: 404 });
  return new Response(obj.body, {
    headers: {
      'Content-Type': obj.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
