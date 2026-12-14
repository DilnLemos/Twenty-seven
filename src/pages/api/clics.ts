import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

/** Cuenta un clic a WhatsApp por producto y día (hora de Colombia). Público, sin cookies. */
export const POST: APIRoute = async ({ request }) => {
  let slugs: unknown;
  try {
    slugs = ((await request.json()) as { slugs?: unknown }).slugs;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.length > 20) return new Response(null, { status: 400 });
  const unique = [...new Set(slugs.filter((s): s is string => typeof s === 'string' && s.length <= 80))];
  if (!unique.length) return new Response(null, { status: 400 });

  const day = new Date(Date.now() - 5 * 3600_000).toISOString().slice(0, 10);
  // Solo cuenta productos que existen: así nadie llena la tabla con claves inventadas.
  await env.DB.batch(
    unique.map((slug) =>
      env.DB.prepare(
        `INSERT INTO clicks (slug, day, count) SELECT slug, ?2, 1 FROM products WHERE slug = ?1 AND active = 1
         ON CONFLICT (slug, day) DO UPDATE SET count = count + 1`,
      ).bind(slug, day),
    ),
  );
  return new Response(null, { status: 204 });
};
