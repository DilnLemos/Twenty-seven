/** Sesión del admin: cookie firmada con HMAC-SHA256. Un solo usuario y contraseña (secretos ADMIN_USER y ADMIN_PASSWORD). */
import { env } from 'cloudflare:workers';

export const SESSION_COOKIE = 't27_admin';
const SESSION_DAYS = 7;
const MAX_FAILS = 5;
const WINDOW_MIN = 15;

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

/** Comparación en tiempo constante (compara los hashes, no el texto). */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export async function createSession(): Promise<{ value: string; maxAge: number }> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  const payload = String(exp);
  return { value: `${payload}.${await hmac(payload)}`, maxAge: SESSION_DAYS * 86400 };
}

export async function isValidSession(cookie: string | undefined): Promise<boolean> {
  if (!cookie) return false;
  const [payload, sig] = cookie.split('.');
  if (!payload || !sig || !/^\d+$/.test(payload)) return false;
  if (Number(payload) < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(payload));
}

export async function checkCredentials(user: string, password: string): Promise<boolean> {
  const [u, p] = await Promise.all([safeEqual(user, env.ADMIN_USER), safeEqual(password, env.ADMIN_PASSWORD)]);
  return u && p;
}

export function sessionCookie(value: string, maxAge: number, secure: boolean): string {
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

/** ¿Esta IP ya agotó sus intentos en la ventana? */
export async function isLockedOut(ip: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MIN * 60_000).toISOString();
  const row = await env.DB.prepare('SELECT count(*) AS n FROM login_fails WHERE ip = ? AND at > ?').bind(ip, since).first<{ n: number }>();
  return (row?.n ?? 0) >= MAX_FAILS;
}

export async function recordFail(ip: string): Promise<void> {
  const now = new Date();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO login_fails (ip, at) VALUES (?, ?)').bind(ip, now.toISOString()),
    env.DB.prepare('DELETE FROM login_fails WHERE at < ?').bind(new Date(now.getTime() - 24 * 3600_000).toISOString()),
  ]);
}

export const clearFails = (ip: string) => env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
