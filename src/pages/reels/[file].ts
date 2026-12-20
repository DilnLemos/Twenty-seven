import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

/**
 * Sirve los videos de /videos/ con soporte de Range (206). Los estáticos de Cloudflare siempre
 * responden 200 con el archivo completo y Safari en iPhone no reproduce un video sin 206.
 */
export const GET: APIRoute = async ({ params, request }) => {
  if (!/^[a-z0-9-]+\.mp4$/.test(params.file ?? '')) return new Response(null, { status: 404 });
  const asset = await env.ASSETS.fetch(new URL(`/videos/${params.file}`, request.url));
  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=604800');
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')?.trim() ?? '');
  if (!asset.ok || !m || (m[1] === '' && m[2] === '')) return new Response(asset.body, { status: asset.status, headers });

  const buf = await asset.arrayBuffer();
  const size = buf.byteLength;
  const start = m[1] === '' ? Math.max(0, size - Number(m[2])) : Number(m[1]);
  const end = m[1] === '' || m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1);
  if (start >= size || start > end) {
    headers.set('Content-Range', `bytes */${size}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(buf.slice(start, end + 1), { status: 206, headers });
};
