# Progreso

_Última actualización: 20 de diciembre de 2026 (cierre del día)._

## Dónde quedamos

El sitio está **publicado en prueba** en <https://twentyseven.twentyseven27.workers.dev>, en la cuenta de Cloudflare del cliente y en el plan gratuito (sin tarjeta). Está **cerrado a buscadores** (`noindex` y `robots.txt` bloqueado) mientras viva en `workers.dev`, y el **catálogo está vacío**: falta cargar los productos reales desde el admin.

Ramas: `diseno` y `main` están iguales en GitHub (todo integrado).

## Hecho ✅

**Sitio público**
- [x] Inicio con portada, «Lo nuevo», cómo comprar, encargos, Gift Cards, tienda física, contacto y comunidad. Diseño migrado al Figma.
- [x] Catálogos Hombre, Mujer y Niños con tema propio, filtros, búsqueda y orden. Ficha de producto, lista de pedido que termina en WhatsApp, encargos y página 404.
- [x] Datos reales del negocio en `src/config/site.ts`: WhatsApp, dirección completa (Calle 9A #4-11), horario real, redes, medios de pago, envíos y FAQ. Sin etiquetas de «ejemplo».
- [x] **Reels reales** de Instagram en «Nuestra comunidad»: 3 videos (~2 MB c/u) que solo se descargan al pulsar play, con portada y enlace a Instagram. Se sirven con Range (206) por `/reels/<id>.mp4` para que Safari en iPhone los reproduzca (verificado en iPhone).
- [x] Fuera el modo prototipo y la sección de testimonios.
- [x] SEO: títulos y descripciones, canónicos, Open Graph, JSON-LD de negocio local, `sitemap.xml` y `robots.txt` de producción.

**Rendimiento (PageSpeed)**
- [x] Fuentes servidas desde el propio sitio (API de fuentes de Astro): sin Google Fonts.
- [x] Fotos de portada responsivas (750 / 860 / 1100 / original): en móvil 141 KiB → 23,5 KiB.
- [x] Google Maps se carga solo al tocar «Ver mapa».
- [x] Carrito con `client:idle`; diapositivas de la portada como `div role="group"`, las inactivas con `inert`.

**Admin (Plan C)**
- [x] Ingreso con usuario y contraseña; sin sesión, `/admin/*` responde 404. Bloqueo temporal tras varios intentos fallidos.
- [x] Lista de productos (buscar, filtrar por sección, cambiar modalidad, eliminar), crear y editar con vista previa, y reporte mensual de cambios y clics para WhatsApp.
- [x] Tallas y colores **opcionales** por producto.

**Backend, despliegue y copias**
- [x] Cloudflare Workers + D1 (productos, clics, cambios cobrables) + Workers KV (fotos; R2 exigía tarjeta).
- [x] Desplegado y probado en producción (ingreso, crear producto con foto, verlo, eliminarlo). Base limpia (0 productos, 0 cambios).
- [x] Copias de seguridad: `npm run backup` (D1 + fotos incrementales a `backups/`, para subir a Drive) y `npm run restore` (solo sobre base vacía). Time Travel de D1 (7 días) documentado en `docs/BACKEND.md`.

**Calidad**
- [x] `astro check` y ESLint limpios. e2e local (`scripts/verify.mjs`): **138/139**; la que falla es por las fuentes del servidor de desarrollo tras un despliegue (ver «Problemas conocidos»), no por el código.
- [x] Accesibilidad (axe, WCAG 2.1 AA): **0 problemas** en las 5 páginas revisadas.

## Lo que sigue (en este orden) ⏭️

1. **Fuentes en iPhone:** en WebKit (motor de Safari) cargan bien; revisar en el iPhone con pestaña privada, sin Modo de aislamiento ni bloqueadores. Si siguen sin verse, mandar captura.
2. **Cargar los productos reales** desde <https://twentyseven.twentyseven27.workers.dev/admin/ingreso/> (credenciales en `~/t27-secrets.env`, fuera del repo).
3. **Revisión con el dueño** sobre el sitio publicado, en celular y computador.
4. **Primera copia de seguridad** (`npm run backup`) después de cargar los productos, y subirla a Drive.
5. **Comprar y conectar el dominio:** conectarlo al Worker, cambiar `site.url` en `src/config/site.ts` y `site` en `astro.config.mjs`, y desplegar (la indexación se abre sola fuera de `workers.dev`).
6. **Search Console y Perfil de Empresa de Google** con el dominio definitivo: enviar `/sitemap.xml`.

## Pendiente en general ⏳

- [ ] Subtítulos o transcripción de los reels (accesibilidad WCAG 1.2).
- [ ] Limpiar las fotos que quedan en KV al eliminar productos (no se borran solas).
- [ ] Contraste del carrusel de la portada: PageSpeed puede marcarlo si mide durante el fundido; arreglarlo implica cambiar el efecto.
- [ ] Decidir qué hacer con `imgs/` (originales de reels y fotos) y con el documento «Pantallas del Plan C» (sin versionar).
- [ ] Preguntas abiertas del Plan C: ¿quién carga los productos (nosotros o el dueño, con capacitación)?, ¿una foto o hasta 3?

## Problemas conocidos ⚠️

- **Límites del plan gratis:** KV 1 GB, 1.000 escrituras y 100.000 lecturas al día; D1 5 GB y 100.000 escrituras al día. Se reinician a las 00:00 UTC (7 p. m. en Colombia).
- **Pruebas e2e:** dependen de los productos de prueba, así que solo corren en local. Si un despliegue reconstruye el sitio con el servidor de desarrollo abierto, este deja de servir las fuentes: reiniciarlo.
- **Sesión de `cf`:** vence a la hora; para desplegar hay que repetir `npx cf auth login --force`.
- **Transición entre páginas:** solo en navegadores con View Transitions entre documentos (Chrome y Edge).
- **Giroscopio de las Gift Cards:** en iPhone necesita un permiso que el sitio no pide.
