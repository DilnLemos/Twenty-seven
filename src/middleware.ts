import { defineMiddleware } from 'astro:middleware';
import { isValidSession, SESSION_COOKIE } from './lib/auth';

const PUBLIC_ADMIN = new Set(['/admin/ingreso/', '/admin/ingreso', '/api/admin/ingreso']);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const isApi = pathname.startsWith('/api/');

  // Cualquier escritura debe venir de este mismo sitio (defensa extra frente a CSRF).
  if (isApi && ctx.request.method !== 'GET' && ctx.request.method !== 'HEAD') {
    if (ctx.request.headers.get('origin') !== ctx.url.origin) return new Response('Origen no permitido', { status: 403 });
  }

  // Panel invisible: sin sesión, las páginas /admin/* responden como si no existieran (404).
  const isAdmin = pathname.startsWith('/admin') || pathname.startsWith('/api/admin');
  if (isAdmin && !PUBLIC_ADMIN.has(pathname)) {
    if (!(await isValidSession(ctx.cookies.get(SESSION_COOKIE)?.value))) {
      return isApi ? Response.json({ error: 'No autorizado' }, { status: 401 }) : ctx.rewrite('/404');
    }
  }

  const res = await next();
  if (isAdmin) res.headers.set('Cache-Control', 'private, no-store');
  // El despliegue temporal en *.workers.dev no debe indexarse; en el dominio real no se añade.
  if (ctx.url.hostname.endsWith('.workers.dev')) res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
});
