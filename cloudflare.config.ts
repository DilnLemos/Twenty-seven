import { bindings, defineConfig } from 'cf/config';

/** ID fijo solo para la base D1 simulada en local (db:local lo usa también). */
const LOCAL_D1_ID = '00000000000000000000000000000027';

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'twentyseven',
    compatibilityDate: '2026-12-08',
    entrypoint: '@astrojs/cloudflare/entrypoints/server',
    env: {
      ASSETS: bindings.assets(),
      // En producción (--mode production) Cloudflare crea la base; en local usa el ID fijo.
      DB: bindings.d1(mode === 'production' ? { name: 'twentyseven' } : { name: 'twentyseven', id: LOCAL_D1_ID }),
      // Fotos en KV (gratis, sin tarjeta). Sin id: Cloudflare crea el namespace al desplegar; en local se simula.
      PHOTOS: bindings.kv(),
      // Secretos: en local salen de .dev.vars; en producción se cargan con `cf deploy --secrets-file`.
      ADMIN_USER: bindings.secret(),
      ADMIN_PASSWORD: bindings.secret(),
      SESSION_SECRET: bindings.secret(),
    },
    observability: { enabled: true },
  },
}));
