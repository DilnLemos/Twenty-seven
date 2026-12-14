# Progreso

_Última actualización: 26 de noviembre de 2026._

## Hecho ✅

**Entorno**
- [x] `/setup-web`: MCP de proyecto, skills en `.claude/skills/` y `CLAUDE.md`.
- [x] Astro 7 + React 19 + TypeScript + Tailwind 4 + GSAP 3. Build estático de 63 páginas.

**Sistema de diseño**
- [x] Tokens en `src/styles/global.css`: colores, tipografías, curvas y duraciones.
- [x] Logo SVG recreado, neón "27", papel rasgado, salpicaduras, marquee, botones, chips, etiquetas y campos.
- [x] Placeholders SVG propios: 14 siluetas × 3 variantes (estudio, póster y detalle con llamadas "Calidad · Comodidad · Diseño exclusivo") × colores.

**Páginas y flujos**
- [x] **Inicio:** hero con texto cinético y punch-in, neón con flicker y glow, stickers, salpicadura con máscara, parallax, marquee en dos direcciones, tres piezas (Vitrina / Encargos / Regalos), destacados con scroll-snap horizontal, 3 reels simulados, contadores, bloque de confianza con mapa de Google Maps, testimonios y CTA final.
- [x] **Catálogo:** filtros por categoría, marca, talla, modalidad, precio (rangos y mín./máx.) y texto. Orden por novedades o precio. Chips quitables, contador, "Limpiar filtros", estado vacío con humor que enlaza al encargo, bottom sheet en móvil, filtros en la URL y animación de entrada y reordenamiento (GSAP Flip).
- [x] **Ficha:** galería de 3 vistas, precio o "Desde" o "A consultar", colores, tallas (agotadas tachadas), etiqueta de modalidad, botón según modalidad, agregar a la lista con animación "vuela a la lista", compartir, copiar enlace, relacionados y barra fija en móvil.
- [x] **Lista de pedido:** panel lateral con cantidades, total estimado, nombre, ciudad y entrega. Genera un solo mensaje de WhatsApp.
- [x] **Encargos:** formulario validado, foto con vista previa, enlace, ayuda de talla guiada (ilustración de la etiqueta, 4 pasos y tabla EUR↔CM), expectativa clara y mensaje estructurado.
- [x] **Gift Cards:** 6 tarjetas neón que se inclinan con mouse o giroscopio, flujo de 4 pasos con vista previa en vivo, 6 ocasiones que cambian el diseño, valor libre con mínimo, bloque para empresas y condiciones "por definir".
- [x] **Cómo comprar** (6 bloques + FAQ en acordeón), **Contacto**, **Acerca del prototipo** y **404**.
- [x] **Admin de demostración:** subir un producto con cronómetro (aparece en el catálogo), lista de subidos con borrar, tabla de clics a WhatsApp con barras y conversión, y reinicio de la demo.
- [x] Banda permanente "PROTOTIPO · datos de prueba".

**Calidad**
- [x] `astro check`: 0 errores, 0 advertencias. ESLint: limpio. Build sin advertencias.
- [x] **Pruebas e2e (`scripts/verify.mjs`): 35/35.** Cubren cada filtro, URL, chips, limpiar, estado vacío, orden, talla obligatoria, lista, codificación del mensaje, encargo con y sin errores, Gift Card con validaciones, admin → catálogo → ficha, 62 rutas sin enlaces rotos y sin errores de consola.
- [x] **Accesibilidad (axe, WCAG 2.1 AA): 0 problemas** en 9 páginas. Foco visible, navegación por teclado, etiquetas en formularios, áreas táctiles de 44 px o más.
- [x] `prefers-reduced-motion` revisado (captura `capturas/movil-inicio-movimiento-reducido.png`).
- [x] 32 capturas en `/capturas` (390 px y 1440 px).
- [x] SEO básico, Open Graph (`public/og.png`) y JSON-LD.

## Pendiente / ideas para después de la reunión ⏳

- [ ] Reemplazar los datos de prueba por productos reales con fotos limpias (y el póster como imagen secundaria).
- [ ] Confirmar con el dueño: número oficial, dirección, horario, medios de pago, anticipo en encargos y condiciones de Gift Cards.
- [ ] Incrustar los reels reales (Instagram/TikTok) en lugar de las maquetas.
- [ ] V1 real: admin con autenticación y almacenamiento en servidor, y medición real de clics.
- [ ] Quitar `noindex` y `robots.txt` restrictivo, agregar sitemap y Perfil de Empresa en Google.
- [ ] Diseñar wireframes en Figma (no se hizo: requería autorizar el MCP manualmente).
- [ ] Optimizar fuentes en producción (auto-hospedar y reducir los pesos de Archivo).

## Problemas conocidos ⚠️

- **Transición entre páginas** (corte con destello lima): solo en navegadores con View Transitions entre documentos (Chrome y Edge). En Safari y Firefox la navegación es normal.
- **Giroscopio de las Gift Cards:** en iPhone necesita un permiso que el prototipo no pide, así que allí la tarjeta no se inclina (en Android sí).
- **Admin:** guarda en este navegador. Si se borra el historial o se usa otro equipo, los productos subidos no aparecen. Fotos muy grandes podrían llenar el espacio; el admin lo avisa.
- **Enlaces en mensajes:** en la demo los enlaces de producto dentro del mensaje de WhatsApp apuntan al servidor local.
- Los textos cinéticos esperan a que carguen las fuentes (máximo 1,2 s) para partir las palabras bien.
