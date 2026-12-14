import type { APIRoute } from 'astro';
import { createProduct } from '../../../../lib/admin-db';
import { parseProductInput } from '../../../../lib/validate';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const parsed = parseProductInput(await request.json().catch(() => null));
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 422 });
  const slug = await createProduct(parsed.value);
  return Response.json({ slug }, { status: 201 });
};
