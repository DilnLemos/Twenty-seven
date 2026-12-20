import type { APIRoute } from 'astro';
import { checkCredentials, clearFails, createSession, isLockedOut, recordFail, sessionCookie } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request, url, redirect }) => {
  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  if (await isLockedOut(ip)) return redirect('/admin/ingreso/?e=bloqueado', 303);

  const form = await request.formData();
  const user = String(form.get('usuario') ?? '').trim().slice(0, 200);
  const password = String(form.get('clave') ?? '').slice(0, 200);
  if (!(await checkCredentials(user, password))) {
    await recordFail(ip);
    return redirect('/admin/ingreso/?e=clave', 303);
  }
  await clearFails(ip);
  const { value, maxAge } = await createSession();
  const res = redirect('/admin/', 303);
  res.headers.append('Set-Cookie', sessionCookie(value, maxAge, url.protocol === 'https:'));
  return res;
};
