import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const MAX_BYTES = 3 * 1024 * 1024;

/** Reconoce el formato por los primeros bytes, no por lo que diga el cliente. */
function detect(b: Uint8Array): { ext: 'webp' | 'jpg' | 'png'; type: string } | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return { ext: 'png', type: 'image/png' };
  return null;
}

export const POST: APIRoute = async ({ request }) => {
  const file = (await request.formData().catch(() => null))?.get('foto');
  if (!(file instanceof File)) return Response.json({ error: 'Falta la foto' }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) return Response.json({ error: 'La foto debe pesar menos de 3 MB' }, { status: 413 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detect(bytes);
  if (!kind) return Response.json({ error: 'Formato no válido: usa JPG, PNG o WebP' }, { status: 415 });

  const key = `p/${crypto.randomUUID()}.${kind.ext}`;
  await env.PHOTOS.put(key, bytes, { httpMetadata: { contentType: kind.type } });
  return Response.json({ path: `/fotos/${key}` }, { status: 201 });
};
