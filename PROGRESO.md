# Progreso

_Última actualización: 20 de diciembre de 2026._

## Dónde quedamos

El sitio está **publicado en prueba** en <https://twentyseven.twentyseven27.workers.dev>, en la cuenta de Cloudflare del cliente y en el plan gratuito (sin tarjeta). Está **cerrado a buscadores** (`noindex` y `robots.txt` bloqueado) mientras viva en `workers.dev`, y el **catálogo está vacío**: falta cargar los productos reales desde el admin.

Rama de trabajo: `diseno` (al día en GitHub). `main` todavía no la incluye.

## Hecho ✅

**Sitio público**
- [x] Inicio con portada, «Lo nuevo», cómo comprar, encargos, Gift Cards, tienda física, contacto y comunidad (reels). Diseño migrado al Figma.
- [x] Catálogos Hombre, Mujer y Niños con tema propio, filtros, búsqueda y orden. Ficha de producto, lista de pedido que termina en WhatsApp, encargos y página 404.
- [x] Datos reales del negocio: WhatsApp, dirección, horario, redes, medios de pago, envíos y FAQ.
- [x] Fuera el modo prototipo (banda, aviso del pie, página «Acerca del prototipo») y la sección de testimonios.
- [x] SEO: títulos y descripciones, canónicos, Open Graph, JSON-LD de negocio local, `sitemap.xml` y `robots.txt` de producción.

**Admin (Plan C)**
- [x] Ingreso con usuario y contraseña; sin sesión, `/admin/*` responde 404. Bloqueo temporal tras varios intentos fallidos.
- [x] Lista de productos (buscar, filtrar por sección, cambiar modalidad con un toque, eliminar con confirmación), crear y editar con vista previa, y reporte mensual de cambios y clics listo para WhatsApp.
- [x] Tallas y colores **opcionales** por producto: la tienda no los pide si el producto no los tiene y el mensaje dice «Talla: por confirmar».

**Backend y despliegue**
- [x] Cloudflare Workers + D1 (productos, clics, registro de cambios cobrables) + Workers KV (fotos). Se cambió R2 por KV porque R2 exigía tarjeta.
- [x] Desplegado y probado en producción: ingreso, crear producto con foto, verlo en la tienda y eliminarlo. Base limpia después de la prueba (0 productos, 0 cambios).
- [x] Copias de seguridad: `npm run backup` (D1 + fotos, incremental, a `backups/` para subir a Drive) y `npm run restore`; Time Travel de D1 documentado en `docs/BACKEND.md`.

**Calidad**
- [x] `astro check` y ESLint limpios. Pruebas e2e en local (`scripts/verify.mjs`): **138/138**.
- [x] Accesibilidad (axe, WCAG 2.1 AA): **0 problemas** en las 5 páginas revisadas.

## Lo que sigue (en este orden) ⏭️

1. **Cargar los productos reales** desde <https://twentyseven.twentyseven27.workers.dev/admin/ingreso/> (credenciales en `~/t27-secrets.env`, fuera del repo).
2. **Revisión con el dueño** sobre el sitio publicado: celular y computador, textos, fotos y flujo de pedido por WhatsApp.
3. **Comprar y conectar el dominio** elegido con el cliente: conectarlo al Worker, cambiar `site.url` en `src/config/site.ts` y volver a desplegar (la indexación se abre sola fuera de `workers.dev`).
4. **Search Console y Perfil de Empresa de Google** con el dominio definitivo: enviar `/sitemap.xml`.
5. **Unir `diseno` a `main`** cuando el dueño apruebe.

## Pendiente en general ⏳

- [ ] Reels reales de Instagram/TikTok en lugar de las maquetas (`src/data/reels.ts`).
- [ ] Auto-hospedar las fuentes y reducir los pesos de Archivo (rendimiento).
- [ ] Limpiar las fotos que quedan en KV al eliminar productos (no se borran solas).
- [ ] Decidir qué hacer con `imgs/` y con el documento «Pantallas del Plan C» (sin versionar).
- [ ] Preguntas abiertas del Plan C: ¿quién carga los productos (nosotros o el dueño, con capacitación)?, ¿una foto o hasta 3?

## Problemas conocidos ⚠️

- **Límites del plan gratis:** KV admite 1 GB de fotos, 1.000 escrituras y 100.000 lecturas al día; D1, 5 GB y 100.000 escrituras al día. Se reinician a las 00:00 UTC (7 p. m. en Colombia). Si se pasan, esas operaciones fallan hasta el reinicio.
- **Pruebas e2e:** dependen de los productos de prueba, así que solo corren en local. En producción se probó a mano el flujo del admin.
- **Sesión de `cf`:** el inicio de sesión de la CLI vence; para volver a desplegar hay que repetir `npx cf login`.
- **Transición entre páginas:** solo en navegadores con View Transitions entre documentos (Chrome y Edge).
- **Giroscopio de las Gift Cards:** en iPhone necesita un permiso que el sitio no pide; allí la tarjeta no se inclina.
