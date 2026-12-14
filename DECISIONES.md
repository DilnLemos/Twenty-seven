# Decisiones, supuestos y verificaciones

_Prototipo construido el 26 de noviembre de 2026._

## 1. Stack y método

- **Skill `/setup-web` invocada al inicio.** Instaló en el proyecto los MCP `context7`, `playwright` y `figma` (`.mcp.json`) y los skills `ui-ux-pro-max`, `design-taste-frontend`, `impeccable`, `animate`, `animation-performance`, `emil-design-eng`, `review-animations`, `seo`, `mempalace`, `mempalace-recall` y `mempalace-task` (`.claude/skills/`). Su guía quedó en `CLAUDE.md`.
- **Stack según la skill** (manda sobre la sección 7 de la tarea): **Astro + React + TypeScript + Tailwind + GSAP**, salida estática. Astro genera páginas estáticas (rápidas y con buen SEO) y React solo se hidrata donde hay interacción (catálogo, ficha, lista, formularios, admin).
- **GSAP en vez de Framer Motion:** la skill lo pide, y ya incluye SplitText (texto cinético), ScrollTrigger (scroll) y Flip (reordenamiento del catálogo) sin sumar otra librería.
- **Sin librería de estado:** un mini-store propio (`src/lib/store.ts`, `useSyncExternalStore` + `localStorage`) comparte la lista entre islas y pestañas.
- **`<dialog>` nativo** para el panel de la lista, el menú y el bottom sheet de filtros: da foco atrapado, tecla Esc y accesibilidad sin dependencias. Las animaciones de entrada y salida usan `@starting-style`.
- **Transición entre páginas:** View Transitions nativas entre documentos (`@view-transition`), corte seco con destello lima. Solo funciona en Chrome y Edge; en otros navegadores la navegación es normal.
- **Figma (paso 2 del flujo de `CLAUDE.md`) no se usó:** el MCP de proyecto requiere autorización manual (`/mcp`) y la tarea pedía trabajar sin supervisión. Se diseñó directo en código, con revisión visual en Playwright a 390 px y 1440 px.
- **Context7 no estuvo disponible en esta sesión** (los MCP de proyecto se activan al reiniciar Claude Code). Las APIs de Astro 7, Tailwind 4 y GSAP 3.15 se validaron compilando y probando.
- **`eslint-plugin-jsx-a11y` no se instaló** porque aún no es compatible con ESLint 10. La accesibilidad se audita con **axe-core** (`scripts/a11y.mjs`): 0 problemas WCAG 2.1 AA en 9 páginas.
- Los recursos de ejemplo del skill `design-taste-frontend` (`assets/`, 38 MB) están en `.gitignore`.

## 2. Identidad visual: qué se pudo verificar

| Fuente | Resultado |
| --- | --- |
| Instagram `@_store_twenty27` | No se pudo revisar: Instagram bloquea el acceso automatizado y la búsqueda web no la indexa. No se insistió. |
| TikTok `@twentyseven27r` | Sin resultados públicos indexados. |
| **Video `referencia/Catálogo&IdentidadVisual-Whatsapp.mp4`** (catálogo de WhatsApp grabado) | **Sí, fuente principal.** Se extrajeron fotogramas. |
| `TwentySeven — Análisis estratégico y propuesta de valor.md` | Sí: contexto de negocio, voz y tono. |

**Hallazgos del video, aplicados al prototipo:**
- Amarillo neón medido en los fotogramas ≈ `#F0FA32` a `#FAFA32`. Se usa **`#F0FA32`** (un poco más lima que amarillo, como pide la marca).
- El logo es un script grueso, relleno blanco, contorno negro y borde exterior amarillo. Se recreó con **Kaushan Script** en SVG de 3 capas (no es el archivo original).
- Los pósters usan papel rasgado, códigos de barras, matrices de puntos, sellos circulares con texto ("DISPONIBLE · …"), bandas de texto repetido ("BOSS • BOSS •"), texto vertical y llamadas con línea fina. Todo esto se trasladó a los placeholders SVG y a los separadores.
- El catálogo de WhatsApp muestra categorías sin precio ni talla y el botón "Añadir a la solicitud de pedido". El prototipo resuelve justo eso.

**Tipografías (Google Fonts, `display=swap`):** Anton (titulares), Kaushan Script (logo), Archivo (texto).

## 3. Qué es ficticio

- **Todos los productos (53)**, sus nombres, precios, tallas y colores.
- **Marcas inventadas:** Urbano Lab, Norte 27, Asfalto, Brisa Sport, Kilo Street, Cañaduzal, Ruta Valle y Pulso. No hay nombres, logos ni imágenes de marcas reales.
- **Imágenes:** ilustraciones SVG propias (siluetas tipo calcomanía sobre composiciones de póster). No se usó ninguna foto de terceros ni de las redes de la tienda.
- **El horario.** (El WhatsApp `+57 311 379 9559` y la dirección Calle 9A, Roldanillo, sí son reales; el mapa es Google Maps embebido sin API key.)
- **Testimonios** (marcados "de ejemplo"), reels (maquetas animadas con vistas aproximadas) y la tabla de clics del admin.
- Las cifras de comunidad (+1.400 seguidores, 7.000 vistas) vienen del análisis estratégico y se presentan como aproximadas.

## 4. Supuestos de negocio (por confirmar con el dueño)

Están marcados en la interfaz como "ejemplo / por confirmar":
- Medios de pago (transferencia, Nequi/Daviplata, efectivo), Sistecrédito sujeto a aprobación, costo de la contra entrega.
- Tiempos de envío (1 a 4 días hábiles) y encargos (~3 días hábiles).
- **Anticipo en encargos:** no se cobra (confirmado por el usuario, 14 dic. 2026). El sitio lo dice en el formulario y en las preguntas frecuentes.
- Política de cambios de talla.
- Gift Cards: vigencia de 6 meses, uso único con saldo a favor, no reembolsable, valor mínimo libre de $50.000 y máximo de $1.000.000.
- "Enviamos a 32 departamentos" (contador del inicio).

## 5. Decisiones de producto

- **Modalidad por producto** (Disponible / Bajo pedido), como recomienda el análisis. En Disponible, las tallas sin stock se ven tachadas y se sugiere encargarlas. En Bajo pedido se acepta cualquier talla.
- **Precio:** fijo en Disponible, "Desde $X" o "A consultar" en Bajo pedido. Los "A consultar" quedan fuera al filtrar por precio y van al final al ordenar por precio.
- **Filtros en la URL**: `categoria`, `marca`, `talla`, `modalidad`, `min`, `max`, `q` y `orden`. Por ejemplo, `/catalogo/?categoria=calzado&talla=41&modalidad=disponible`.
- **Mensajes de WhatsApp:** usan *negrita*, saltos de línea y emojis. Incluyen el enlace a cada ficha para que el vendedor vea exactamente el producto. En la demo el enlace apunta a `localhost`; en producción apuntará al dominio.
- **La lista de pedido no es un carrito:** no hay cobro. Al final pide nombre, ciudad y forma de entrega (opcionales).
- **Ficha en móvil:** una barra fija con precio y botón aparece al pasar el botón principal, para que comprar esté siempre a un toque.
- **Admin:** cronómetro desde el primer campo, para demostrar "en menos de un minuto". Reduce la foto a 720 px para que quepa en `localStorage`. Los productos subidos usan `/producto/?id=…`, porque no existen en el build estático.
- **SEO:** `lang="es-CO"`, títulos y descripciones por página, Open Graph con `og.png`, datos estructurados (`ShoeStore` con dirección de ejemplo, `Product`, `ItemList` y `FAQPage`). Por ser prototipo con datos falsos se puso **`noindex` y `robots.txt` con Disallow**. Para la V1 se pone `isPrototype: false` en `site.ts` y se cambia `robots.txt`.

## 6. Movimiento

- Curvas de Emil Kowalski (`--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, etc.). Se anima solo `transform`, `opacity` y `clip-path`.
- Los hover van solo con `@media (hover: hover) and (pointer: fine)`. El cursor personalizado se desactiva en pantallas táctiles.
- El parpadeo del neón es suave y lento (2 bajadas de opacidad cada 7 s, nunca a negro), seguro para personas fotosensibles. El "corte seco" ocurre una sola vez por sección.
- Con **`prefers-reduced-motion`** quedan solo fundidos: sin parpadeo, marquee, pulso, inclinación, cursor ni texto cinético. El reel queda en su primera escena.
- Si el JavaScript falla, el contenido se muestra igual a los 2,5 s.
