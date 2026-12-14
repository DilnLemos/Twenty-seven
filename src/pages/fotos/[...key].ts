import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const KEY = /^p\/[0-9a-f-]{36}\.(webp|jpg|png)$/;

/** Sirve las fotos de producto guardadas en R2. Las claves son únicas: se pueden cachear para siempre. */
export const GET: APIRoute = async ({ params }) => {
  const key = params.key ?? '';
  if (!KEY.test(key)) return new Response(null, { status: 404 });
  const obj = await env.PHOTOS.get(key);
  if (!obj) return new Response(null, { status: 404 });
  return new Response(obj.body, {
    headers: {
      'Content-Type': obj.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
