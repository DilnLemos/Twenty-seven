// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://twentyseven.example',
  devToolbar: { enabled: false },
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  },

  // Sin procesamiento de imágenes de Astro (las fotos llegan ya recortadas y comprimidas desde el admin)
  // y sin sesiones de Astro (el admin usa su propia cookie firmada): así Cloudflare no crea los
  // servicios Images ni KV "SESSION", que no usamos.
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false
});