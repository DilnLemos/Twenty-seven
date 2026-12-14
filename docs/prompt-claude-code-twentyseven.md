# PROMPT PARA CLAUDE CODE — Prototipo web TwentySeven

> Pega todo lo que está debajo de la línea en Claude Code, en una carpeta vacía, y déjalo trabajando.

---

## 0. MODO DE TRABAJO (LEE ESTO PRIMERO)

Vas a trabajar **de forma 100 % autónoma durante varias horas, sin supervisión**. El usuario estará durmiendo.

- **NO hagas preguntas, NO pidas confirmaciones, NO te detengas a esperar respuesta.** Si algo es ambiguo, elige la opción más razonable, anótala en `DECISIONES.md` y sigue.
- Tienes permiso para **buscar en la web** (WebSearch / WebFetch) todo lo que necesites: referencias visuales de la marca, tendencias de tiendas urbanas/sneakers, ejemplos de catálogos con filtros, documentación de librerías, fuentes y paletas.
- Tienes permiso para instalar dependencias, crear, editar y borrar archivos **dentro de esta carpeta de proyecto**. No toques nada fuera de ella.
- Si algo falla, intenta resolverlo (hasta 3 enfoques distintos) antes de dejarlo documentado como pendiente. Nunca te quedes bloqueado: degrada con elegancia y continúa.
- Haz commits de git frecuentes (inicializa el repo si no existe), uno por hito, con mensajes claros. Mantén un archivo `PROGRESO.md` actualizado con lo hecho y lo pendiente, para que el trabajo sea retomable.
- No publiques ni despliegues nada en internet. No uses claves, cuentas ni servicios de pago. Todo debe correr en local.

## 1. SKILL OBLIGATORIA

**Arma el proyecto usando la skill `/setup-web`** (skill de desarrollo web). Invócala al inicio y sigue sus convenciones de estructura, stack, calidad, accesibilidad y verificación. Lo que diga la skill sobre el stack manda sobre mis sugerencias de la sección 7. Si por alguna razón la skill no estuviera disponible, anótalo en `DECISIONES.md` y usa el stack por defecto de la sección 7.

## 2. CONTEXTO DEL NEGOCIO

**TwentySeven** (`@_store_twenty27` en Instagram) es una tienda urbana de **Roldanillo, Valle del Cauca (Colombia)**. Vende **calzado, gorras, ropa y accesorios** urbanos y deportivos. Se define a sí misma como "la tienda urbana más chimba del Norte del Valle". Tiene unos 1.400 seguidores en Instagram y sus reels de humor del equipo alcanzan hasta 7.000 vistas.

Hoy vende por WhatsApp, con un catálogo de WhatsApp que solo muestra categorías (sin precio ni talla) y por Instagram/TikTok. Ofrece envíos nacionales, contra entrega, apartado, Sistecrédito, verificación de talla con foto de la etiqueta y **Gift Cards de $60.000, $80.000 y $100.000 COP**. También consigue **originales bajo pedido** (entrega aprox. 3 días hábiles).

**Objetivo de este trabajo:** un **prototipo base funcional, para mostrárselo al dueño del negocio en una reunión**, que le haga decir "esto es mío". No es el sitio final: es una demo convincente, navegable en celular y computador, con datos de prueba.

**Lo que el sitio resuelve (la propuesta de valor):** convertir en pedidos el alcance que ya tiene en redes. El sitio **no reemplaza WhatsApp: le envía solicitudes ordenadas.** Aporta lo que WhatsApp no hace: precio y talla a la vista, filtros, enlace por producto, formulario de encargos, Gift Cards y confianza para quien compra desde otra ciudad.

## 3. IDENTIDAD VISUAL (FIEL A SUS REDES)

Intenta primero revisar `https://www.instagram.com/_store_twenty27/` con WebFetch o búsqueda web (Instagram suele bloquear el acceso: si no puedes, **no insistas**; busca otras referencias públicas de la marca, TikTok `@twentyseven27r`, y trabaja con lo descrito aquí). Anota en `DECISIONES.md` qué pudiste y qué no pudiste verificar.

**Lenguaje visual observado:**
- Base **negra / grafito** con un acento **amarillo lima neón** (logo, paredes de la tienda, casi todo el contenido). Lima solo sobre negro; sobre blanco no se lee.
- **Logotipo en script con contorno** (tipo marcador/neón). El aviso de neón **"27"** de la tienda es el ícono de marca.
- **Titulares** en sans condensada, negrita, MAYÚSCULAS, a veces en **vertical**.
- **Bordes de papel rasgado**, salpicaduras de pintura, **códigos de barras**, puntos decorativos, llamadas con líneas finas ("Calidad", "Diseño exclusivo", "Comodidad").
- Dos líneas de contenido: **pósters de producto con estética editorial** y **reels de humor** del equipo (jefe y empleados, situaciones de trabajo cotidianas, fechas de comunidad como la Selección o festividades).

**Cómo trasladarlo a la web:**
- Modo oscuro por defecto. Lima solo en acentos, botones, etiquetas y estados activos.
- Papel rasgado **solo en separadores y banners**; las fichas de producto deben ser limpias y legibles.
- Tipografías sugeridas (Google Fonts, verifica que carguen; si no, elige alternativas parecidas): titulares condensados tipo *Anton* / *Bebas Neue* / *Oswald*; script para el logo tipo *Kaushan Script* / *Permanent Marker* / *Yellowtail*; cuerpo limpio tipo *Inter* / *DM Sans*.
- Paleta inicial (ajústala si encuentras referencias mejores): negro `#0A0A0A`, grafito `#151515` y `#1F1F1F`, lima neón `#D4FF00` (o el que mejor represente la marca), blanco roto `#F2F2EC`, gris `#8A8A8A`.
- **Logo:** recréalo como SVG/texto estilizado ("Twenty" + "27" con contorno y brillo neón). No uses el logo real como imagen descargada; construye una versión propia fiel en estilo.

**Voz y tono:** cercana, parcera, orgullosamente local, con humor. Microcopys como *"¿No la encuentras? Nosotros te la conseguimos"*, *"Pide con confianza"*, *"Apoyemos lo nuestro"*. **El humor va en el tono, nunca en información de precios, tiempos o condiciones**, que debe ser siempre clara. Todo el sitio en **español de Colombia**.

## 4. ANIMACIONES Y MOVIMIENTO (LO QUE MÁS DEBE SE NOTAR)

Reproduce el "lenguaje de movimiento" típico de sus reels y publicaciones, adaptado a web:

- **Texto cinético:** titulares que entran palabra por palabra, con escala y desplazamiento rápido; palabras clave que "golpean" con un zoom breve (punch-in).
- **Cortes rápidos / flash:** transiciones de sección tipo corte seco, con destello lima de 1–2 frames.
- **Marquee infinito** de frases en banda (ej. "ENVÍOS A TODO EL PAÍS • CONTRA ENTREGA • GIFT CARDS • ORIGINALES BAJO PEDIDO •"), a veces en dos direcciones.
- **Neón:** el "27" y títulos clave con parpadeo (flicker) suave y glow pulsante.
- **Papel rasgado y stickers:** elementos que entran con rotación leve, sombra y "pegado" tipo calcomanía; salpicaduras que se revelan con máscara.
- **Glitch / RGB split** sutil en hover de títulos e imágenes.
- **Tarjetas de producto:** hover con elevación, ligera rotación y revelado de segunda imagen; etiqueta que se desliza.
- **Scroll:** revelados escalonados, parallax suave, sección horizontal con scroll-snap para destacados, contadores que suben (ej. "+1.400 en la comunidad").
- **Cursor** personalizado en escritorio (punto lima que crece sobre elementos interactivos). Desactivar en táctil.
- Microinteracciones: botón "Pedir por WhatsApp" con pulso, agregar a la lista con animación "vuela al carrito".
- **Reels destacados:** una sección que imita un reel vertical (marco de teléfono con animación en bucle de texto cinético y stickers) para sugerir dónde irán los reels reales incrustados.

**Reglas de calidad del movimiento:**
- Respeta `prefers-reduced-motion`: con esa preferencia, deja solo fundidos simples y sin parpadeos.
- Mantén 60 fps: anima `transform` y `opacity`, evita animar layout. Sin parpadeos rápidos que puedan afectar a personas fotosensibles (limita el flicker a algo suave y lento).
- La animación acompaña, no estorba: la información de precio y compra debe ser siempre rápida de alcanzar.

## 5. QUÉ DEBE TENER EL PROTOTIPO

Sitio multipágina (o SPA con rutas) en **mobile-first** (se verá sobre todo en celular, probar en 390 px) y bien en escritorio.

1. **Inicio:** hero animado con logo neón y frase de marca; banda marquee; accesos a las tres piezas **Vitrina / Encargos / Regalos**; destacados con scroll horizontal; sección de reels; bloque de confianza (dirección, horario, mapa de ejemplo, envíos); testimonios de prueba.
2. **Catálogo con filtros (pieza central):**
   - Filtros por **categoría** (calzado, gorras, ropa, accesorios), **marca**, **talla**, **modalidad** (Disponible / Bajo pedido), **rango de precio**, y **búsqueda por texto**. Orden: novedades, precio ascendente/descendente.
   - Chips de filtros activos que se pueden quitar, contador de resultados, botón "Limpiar filtros", estado vacío con humor ("Nada por aquí, parce… ¿te lo conseguimos?" enlazando al formulario de encargo).
   - En móvil: filtros en un panel inferior (bottom sheet) con aplicar/limpiar.
   - Los filtros se reflejan en la URL (compartible).
   - Cuadrícula con animación de entrada y de reordenamiento al filtrar.
3. **Ficha de producto:** galería, precio (o "Desde $X"/"A consultar" en bajo pedido), selector de talla y color, **etiqueta de modalidad** ("Entrega inmediata" en lima / "Bajo pedido · ~3 días" en neutro con reloj), botón que cambia según modalidad ("Pedir ahora" / "Solicitar encargo"), enlace permanente por producto, productos relacionados, botón compartir.
4. **Lista de pedido** (no es un carrito de pago): panel lateral con varios productos, talla y cantidad; botón que **genera un único mensaje de WhatsApp ya escrito** (`https://wa.me/573000000000?text=...`, número ficticio configurable en un solo archivo) con el detalle del pedido.
5. **Encargo de originales:** formulario corto (marca y modelo, foto o enlace de referencia, talla, color, ciudad, presupuesto opcional), con **ayuda de talla guiada** (ejemplo visual de cómo fotografiar la etiqueta de un zapato que ya le quede bien), mensaje de expectativa clara ("Confirmamos disponibilidad y precio con el proveedor. Entrega aproximada: 3 días hábiles") y generación del mensaje estructurado de WhatsApp. Validación de campos.
6. **Gift Cards:** ver sección 6.
7. **Cómo comprar:** pagos, Sistecrédito, contra entrega, envíos, apartado y verificación de talla, en bloques claros con íconos y acordeón de preguntas frecuentes. Contenido de ejemplo marcado como "por confirmar con el dueño".
8. **Contacto y ubicación:** dirección de ejemplo, horario, mapa (estático/ilustrado, sin API de pago), botón de WhatsApp.
9. **Panel de administración de demostración (mock, sin backend)** en `/admin`, pensado para celular: formulario de "Subir producto en menos de un minuto" (foto, nombre, categoría, marca, precio, tallas, modalidad) que **guarda en localStorage y aparece en el catálogo**; y una tabla simple de **"clics a WhatsApp por producto"** con datos de prueba, para mostrar cómo el dueño sabrá qué se mueve. Debe verse claramente como demostración.
10. **Banner permanente discreto de "PROTOTIPO · datos de prueba"** y una página `/acerca-del-prototipo` que explique en pocas líneas qué es demo y qué sería la V1.

## 6. GIFT CARDS (ESPECIAL ATENCIÓN)

Mensaje central: **"¿No sabes su talla? Regala una Gift Card."**

- Página dedicada con tarjetas visuales animadas (estilo tarjeta neón, que se inclina con el mouse/giroscopio) de **$60.000, $80.000, $100.000** más una de **$150.000 / $200.000** y la opción de **valor libre** (con mínimo).
- Flujo de solicitud en pasos: elegir valor → para quién y mensaje personalizado (con vista previa en vivo de la tarjeta, que cambia con el texto) → datos de quien regala → resumen → genera el mensaje de WhatsApp. Explicar que se paga por transferencia o en tienda y que **llega por WhatsApp como imagen con código único**.
- Selector de **ocasión** que cambia el diseño de la tarjeta: cumpleaños, Amor y Amistad, Día de la Madre, Día del Padre, grados, Navidad/prima de diciembre.
- Bloque **"Para empresas"**: regalos de fin de año para empleados, con formulario corto de interés (cantidad aproximada y valor).
- Condiciones claras (marcadas como "por definir con el dueño"): vencimiento, uso único, cómo se redime.
- **No integres pasarela de pago.**

## 7. STACK Y ARQUITECTURA (por defecto, si `/setup-web` no indica otra cosa)

- Proyecto estático sin backend: **Vite + React + TypeScript + Tailwind CSS**, **Framer Motion** y/o **GSAP** para animación, **React Router**. (Si `/setup-web` prefiere Astro, Next u otro, síguelo.)
- Datos de prueba en archivos JSON/TS dentro de `src/data/` (productos, marcas, tallas, testimonios, reels, configuración con número de WhatsApp, dirección y horario). **Cambiar contenido no debe requerir tocar componentes.**
- Estado de lista de pedido y productos del admin en `localStorage`.
- Componentes reutilizables y tokens de diseño centralizados (colores, tipografías, espaciados, animaciones) para poder ajustarlos rápido tras la reunión.
- SEO básico y etiquetas Open Graph, `lang="es-CO"`, datos estructurados `LocalBusiness` de ejemplo.
- Rendimiento: imágenes optimizadas/perezosas, fuentes con `font-display: swap`, sin dependencias innecesarias.
- Accesibilidad: contraste suficiente (lima sobre negro), foco visible, navegación por teclado, textos alternativos, etiquetas en formularios, tamaños táctiles ≥ 44 px.

## 8. DATOS Y MATERIAL DE PRUEBA (REGLAS IMPORTANTES)

- **Sin productos reales.** Crea entre **40 y 60 productos ficticios** repartidos en las categorías, con mezcla de Disponible y Bajo pedido, precios realistas en COP (formateados `$149.900`), varias tallas (calzado 36–44, ropa S–XL, gorras talla única) y colores.
- **Marcas inventadas** (ej. "Urbano Lab", "Norte 27", "Asfalto", "Brisa Sport", "Kilo Street"…). **No uses nombres, logos ni imágenes de marcas registradas reales** (Nike, Adidas, Psycho Bunny, etc.) en ningún dato, texto o imagen del prototipo.
- **Imágenes:** no descargues fotos de terceros ni de las redes de la tienda. Genera **placeholders propios con estilo**: siluetas SVG de zapato/gorra/camiseta/accesorio sobre fondos con color, textura de papel rasgado, puntos y código de barras, con variantes de color. Deben verse intencionales y coherentes con la marca, no como cuadros grises.
- Textos de testimonios, direcciones, horarios y teléfonos **claramente ficticios o marcados como ejemplo** (número `573000000000`).
- No incluyas datos personales reales de nadie.
- Todo lo que sea una suposición sobre el negocio (precios, tiempos, condiciones) debe quedar marcado como "ejemplo / por confirmar" en la interfaz o en `DECISIONES.md`.

## 9. PLAN DE EJECUCIÓN SUGERIDO

1. Invocar `/setup-web` y crear el proyecto. Commit inicial.
2. Investigar en la web (breve y enfocado): referencias de la marca y de tiendas urbanas/sneakers con estética neón-oscura, catálogos con filtros móviles, fuentes y paleta. Resumir hallazgos en `DECISIONES.md`.
3. Sistema de diseño: tokens, tipografías, logo SVG, componentes base (botón, chip, etiqueta, tarjeta, separador de papel rasgado, marquee).
4. Datos de prueba y placeholders de imagen.
5. Catálogo + filtros + ficha de producto (lo más importante: pulirlo antes que el resto).
6. Lista de pedido y mensajes de WhatsApp.
7. Encargo de originales.
8. Gift Cards.
9. Inicio con animaciones y sección de reels; Cómo comprar; Contacto.
10. Admin de demostración.
11. Pulido de animaciones, accesibilidad, rendimiento y responsive.
12. Verificación y entrega (sección 10).

Si el tiempo o los recursos se agotan, **prioridad de recorte (de más a menos importante):** catálogo con filtros y ficha → lista de pedido a WhatsApp → inicio con animaciones → Gift Cards → encargos → cómo comprar/contacto → admin. Lo que quede fuera, documéntalo en `PROGRESO.md`.

## 10. VERIFICACIÓN Y ENTREGA (OBLIGATORIO ANTES DE TERMINAR)

- `npm run build` sin errores y sin advertencias graves; lint y chequeo de tipos limpios.
- Levanta el sitio en local y **pruébalo de verdad** (si hay Playwright o puedes instalarlo, úsalo): captura pantallas en **390 px (móvil)** y **1440 px (escritorio)** de Inicio, Catálogo (con y sin filtros), Ficha, Lista de pedido, Encargo, Gift Cards, Admin. Revísalas tú mismo y corrige lo que se vea mal (desbordes, textos cortados, contraste, animaciones rotas). Guarda las capturas en `/capturas`.
- Prueba los flujos: aplicar y limpiar cada filtro, filtros en URL, agregar a la lista, generar el mensaje de WhatsApp (revisa que el texto quede bien codificado), enviar el formulario de encargo con y sin errores, previsualizar y generar una Gift Card, subir un producto desde el admin y verlo en el catálogo.
- Sin errores en la consola del navegador. Sin enlaces rotos.
- Revisa con `prefers-reduced-motion` activado.

**Archivos finales en la raíz del proyecto:**
- `README.md`: cómo instalar, correr y editar el contenido (en español, con pasos para alguien no técnico: "cómo abrir el prototipo en 3 pasos").
- `DECISIONES.md`: decisiones tomadas, supuestos, qué se pudo y no se pudo verificar de sus redes, y qué es ficticio.
- `PROGRESO.md`: qué quedó hecho, qué quedó pendiente y problemas conocidos.
- `PARA-LA-REUNION.md`: guion corto (1 página) para mostrar el prototipo al dueño: qué enseñar y en qué orden (catálogo con filtros → ficha → lista a WhatsApp → encargo → Gift Cards → admin de 1 minuto), y las 5 preguntas clave que el prototipo ayuda a responder (ticket promedio, encargos al mes, quién actualiza el catálogo, anticipo en encargos, número oficial).

Al terminar, deja el servidor de desarrollo fácil de iniciar (`npm run dev`) y un resumen final breve con lo logrado, lo pendiente y cómo abrirlo.

## 11. LO QUE NO DEBES HACER

- No hacer preguntas ni esperar respuestas.
- No construir e-commerce con pago en línea, cuentas de usuario, inventario real por talla, blog, chatbot ni app móvil. Es un prototipo.
- No usar marcas, logos ni fotos de terceros; no copiar imágenes ni videos de Instagram/TikTok.
- No incluir información de precios o condiciones como si fuera real y definitiva.
- No sacrificar legibilidad ni velocidad por efectos. La estética es fuerte, pero comprar debe ser fácil.
