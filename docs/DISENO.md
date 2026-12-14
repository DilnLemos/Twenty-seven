# Migración al diseño del Figma

Archivo: `WyoRF56JFXYMeyjSuyLLtw` (TwentySeven — Tienda web). Rama de trabajo: `diseno`.
Se migra pantalla por pantalla; cada una se compara con el Figma en escritorio (1440) y móvil (390).

## Reglas acordadas
- El Figma manda sobre el diseño actual, incluidas las animaciones. El Figma no trae animaciones propias: las indica el usuario.
- La **ficha de producto** queda pendiente (no está en el Figma).
- El **admin** no existe en el Figma: se diseña aquí con el mismo estilo, sin complicarlo.
- Las funciones (backend, filtros, lista, encargos) no cambian; las 66 pruebas de `scripts/verify.mjs` deben seguir pasando.

## Pantallas del Figma
| Pantalla | Escritorio | Móvil |
|---|---|---|
| Inicio (portada Hombre/Mujer/Niños, Nuestros productos, Compra en tres pasos, Comunidad + Clientes felices, Gift Card, Tienda física, Encargo, pie) | `2:2` | `61:546` |
| Menú (+ Catálogo desplegable `6:331`) | `2:3` | `61:547`, menú abierto `64:831` |
| Carrito: panel lateral «Tu lista» | `52:208` | hoja inferior `64:900` |
| Catálogo Hombre / Mujer / Niños | (sin pantalla propia) | `63:545`, `63:744`, `63:931` |
| Filtros (hoja) | — | `64:545` |
| Encargos | sección del Inicio `5:208` | `65:558` |
| 404 | — | `65:764` |
| Componentes (tarjetas, reel, testimonio) | `2:85` | — |
| Guía SEO | `18:217` | — |
No hay Figma de: ficha, admin, Cómo comprar (página), Contacto (página), Gift Cards (página), Footer de escritorio.

## Valores base (sin variables en Figma: se tomaron de los componentes)
- **Fondo** `#0b0b0b` · tarjeta `#141414` borde `#232323` · barra de filtros `#161616` borde `#262626` · borde de botón `#333`.
- **Amarillo** `#f7fc56` (botones, acento, etiquetas). Texto `#fff`, secundario `#d4d4d4` / `#e5e5e5`, apagado `#8f8f8f`. Secciones claras: crema `#ecece6` con degradado amarillo.
- **Tipografía**: Montserrat (SemiBold 600, Bold 700, ExtraBold 800). Logo en Kaushan Script.
- **Títulos de sección**: 72 px, Bold, MAYÚSCULAS (con CSS), interlineado 1.08, tracking −1.44 px; primera línea blanca, segunda amarilla.
- **Contenedor**: ancho 1440, margen lateral 120 px (contenido de 1200).
- **Tarjeta de producto**: 288 px de ancho, radio 24, padding 12; foto 264×264 radio 16 con degradado `#2c2c2c → #151515`; etiqueta pastilla (Entrega inmediata: fondo amarillo, texto negro; Bajo pedido: fondo `#0b0b0bb3`, borde amarillo, texto blanco; 11 px ExtraBold, tracking 0.66); nombre 15 px Bold; precio 18 px ExtraBold; botón «+» 44×44 radio 14 amarillo.
- **Pestañas** Hombre/Mujer/Niños: píldora `#161616` con la activa blanca (texto negro). Filtros: píldoras de 44 px con borde 1.5 px (activo amarillo).
- **Menú**: alto ~93, padding 18×120, enlaces 14 px Bold `#e5e5e5` (activo amarillo), búsqueda y carrito en círculos de 48 px (carrito amarillo).
- **Bordes de papel rasgado** entre secciones (negro ↔ crema ↔ amarillo).
- **Botones**: píldora 54 px, 15 px ExtraBold; relleno amarillo o contorno amarillo.
