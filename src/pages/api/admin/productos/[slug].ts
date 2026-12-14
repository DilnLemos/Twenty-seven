import type { APIRoute } from 'astro';
import { deactivateProduct, updateProduct } from '../../../../lib/admin-db';
import { parseProductInput } from '../../../../lib/validate';

export const prerender = false;

export const PUT: APIRoute = async ({ request, params }) => {
  const parsed = parseProductInput(await request.json().catch(() => null));
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 422 });
  const ok = await updateProduct(params.slug ?? '', parsed.value);
  return ok ? Response.json({ slug: params.slug }) : Response.json({ error: 'El producto no existe' }, { status: 404 });
};

export const DELETE: APIRoute = async ({ params }) => {
  const ok = await deactivateProduct(params.slug ?? '');
  return ok ? new Response(null, { status: 204 }) : Response.json({ error: 'El producto no existe' }, { status: 404 });
};
