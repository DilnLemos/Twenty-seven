import type { APIRoute } from 'astro';
import { sessionCookie } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = ({ url, redirect }) => {
  const res = redirect('/admin/ingreso/', 303);
  res.headers.append('Set-Cookie', sessionCookie('', 0, url.protocol === 'https:'));
  return res;
};
