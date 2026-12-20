// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://twentyseven.twentyseven27.workers.dev',
  fonts: [
    {
      name: 'Montserrat',
      cssVariable: '--font-montserrat',
      provider: fontProviders.google(),
      weights: [400, 500, 600, 700, 800, 900],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['sans-serif']
    },
    {
      name: 'Kaushan Script',
      cssVariable: '--font-kaushan',
      provider: fontProviders.google(),
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['cursive']
    }
  ],
  devToolbar: { enabled: false },
  integrations: [react()],

  // Contacto, Cómo comprar y Gift Cards ya no son páginas: viven como secciones de la portada.
  // Las URLs antiguas redirigen (301) a su ancla. Con trailingSlash 'ignore' (por defecto) cubren
  // también la variante con barra final.
  redirects: {
    '/contacto': { status: 301, destination: '/#tienda' },
    '/como-comprar': { status: 301, destination: '/#como-comprar' },
    '/gift-cards': { status: 301, destination: '/#gift-card' }
  },

  vite: {
    plugins: [tailwindcss()]
  },

  // Sin procesamiento de imágenes de Astro (las fotos llegan ya recortadas y comprimidas desde el admin)
  // y sin sesiones de Astro (el admin usa su propia cookie firmada): así Cloudflare no crea los
  // servicios Images ni KV "SESSION", que no usamos.
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false
});