# TwentySeven — prototipo web

Prototipo navegable (con datos de prueba) de la tienda urbana **TwentySeven** de Roldanillo, Valle del Cauca.
Vitrina con filtros, ficha de producto, lista de pedido que termina en WhatsApp, encargos de originales, Gift Cards y un admin de demostración.

> Es una **demo para la reunión con el dueño**: productos, marcas, precios, testimonios, dirección y teléfono son ficticios.

---

## Cómo abrir el prototipo en 3 pasos

1. **Instala Node.js** (versión 22 o más nueva) desde <https://nodejs.org> si no lo tienes.
2. Abre una terminal en esta carpeta y escribe:
   ```bash
   npm install
   ```
3. Luego:
   ```bash
   npm run dev
   ```
   Abre en el navegador la dirección que aparece (normalmente <http://localhost:4321>).
   Para verlo en el celular, conecta el celular a la misma red Wi‑Fi y ejecuta `npm run dev -- --host`; usa la dirección "Network" que aparece.

Para detenerlo: `Ctrl + C` en la terminal.

---

## Cómo cambiar el contenido (sin tocar componentes)

| Quiero cambiar… | Archivo |
| --- | --- |
| Número de WhatsApp, dirección, horario, redes, valores de Gift Card | `src/config/site.ts` |
| Productos (nombre, marca, precio, tallas, colores, modalidad) | `src/data/products.ts` |
| Testimonios | `src/data/testimonials.ts` |
| Reels destacados (maquetas) | `src/data/reels.ts` |
| Cómo comprar y preguntas frecuentes | `src/data/help.ts` |
| Ocasiones y condiciones de Gift Cards | `src/data/giftcards.ts` |
| Datos de prueba de clics del admin | `src/data/admin-demo.ts` |
| Colores, tipografías y curvas de animación | `src/styles/global.css` (bloque `@theme`) |

Para agregar un producto, copia una línea dentro de `raw` en `src/data/products.ts` y cambia los datos.
El número de WhatsApp está en **un solo lugar**: `whatsapp` en `src/config/site.ts`.

---

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` para probar el build |
| `npm run check` | Chequeo de tipos (Astro + TypeScript) |
| `npm run lint` | ESLint |
| `npm run verify` | check + lint + build |
| `node scripts/verify.mjs` | Pruebas end-to-end de los flujos (requiere `npx astro preview --port 4322`) |
| `node scripts/a11y.mjs` | Auditoría de accesibilidad con axe (mismo servidor) |
| `node scripts/capturas.mjs` | Regenera las capturas de `/capturas` (mismo servidor) |
| `node scripts/og.mjs` | Regenera `public/og.png` |

## Stack

Astro 7 (salida estática) + islas de React 19 + TypeScript + Tailwind CSS 4 + GSAP 3 (SplitText, ScrollTrigger, Flip).
Sin backend: la lista de pedido y los productos del admin se guardan en `localStorage`.

## Estructura

```
src/
  config/site.ts         configuración (WhatsApp, dirección, horario…)
  data/                  contenido de prueba
  lib/                   lógica pura: filtros, mensajes de WhatsApp, store local, formatos
  components/            componentes (Astro y React)
  scripts/motion.ts      lenguaje de movimiento (GSAP) por atributos data-*
  pages/                 rutas del sitio
scripts/                 verificación, capturas y OG
capturas/                capturas 390 px y 1440 px
```

Más contexto: `DECISIONES.md`, `PROGRESO.md` y `PARA-LA-REUNION.md`.
