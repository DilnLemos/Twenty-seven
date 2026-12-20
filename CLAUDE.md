# TwentySeven — prototipo web

<!-- setup-web:start -->
## Stack

Astro + React + TypeScript + Tailwind CSS + GSAP (animación con scroll). Salida estática.

## Documentación

Usa siempre el MCP de **context7** para consultar la documentación vigente de Astro, React, TypeScript, Tailwind y GSAP antes de escribir código con ellos.

## Flujo por cada petición de desarrollo

1. **Playwright (MCP):** abre el navegador para ver lo que estás diseñando y construyendo.
2. **Figma (MCP):** diseña primero los wireframes de alta fidelidad y luego pasa a código. Requiere autorizar el servidor con `/mcp`.
3. **Skills de diseño**, tanto en Figma como en código:
   - `ui-ux-pro-max`: diseño profesional de las secciones pedidas.
   - `design-taste-frontend` (taste): referencias visuales profesionales.
   - `impeccable`: ajustes finos y vocabulario de diseño.
4. **Animaciones (skills de Emil Kowalski):** para toda animación de la web usa `animate`, `animation-performance` y `emil-design-eng`; revisa el resultado con `review-animations`. Respeta `prefers-reduced-motion`.
5. **Skill `seo` (claude-seo):** al escribir código, aplícala para la mejor puntuación y posicionamiento en búsquedas.
6. **Skill `ponytail`:** al escribir o refactorizar código, aplícala: el cambio mínimo y completo, sin abstracciones, opciones ni dependencias que nadie pidió. Termina cada entrega con 1–2 líneas sobre lo omitido o los riesgos. Nunca recortes accesibilidad, SEO ni `prefers-reduced-motion`. En la revisión final usa `ponytail-review`.
7. **Ronda de revisiones obligatoria** antes de entregar el código final: errores de compilación y consola, vista en Playwright a varios tamaños, accesibilidad, rendimiento de la animación y SEO. Corrige lo que salga antes de entregar.

## Modo Opus: planificar y delegar

Si la sesión corre en un modelo **Opus**, Claude actúa como orquestador. Analiza, revisa en Playwright, planea y verifica. La implementación la reparte entre subagentes (herramienta `Agent`), en un número acorde al tamaño de la tarea:

- **Pequeña** (1–2 archivos, un ajuste visual): 1 subagente implementa, y Opus revisa el resultado en Playwright.
- **Media** (una sección o componente, varias piezas independientes): 2–3 subagentes en paralelo, uno por pieza sin solapar archivos, más 1 revisor (diseño/accesibilidad).
- **Grande** (varias páginas, refactor, auditoría completa): workflow multiagente (`Workflow`) por fases: explorar → implementar → revisar.

Reglas:
- Cada subagente recibe un encargo autocontenido: rutas, restricciones del diseño, skills a usar y criterio de aceptación.
- Para tareas mecánicas los subagentes usan `sonnet` o `haiku`.
- Opus integra los cambios y ejecuta la ronda de revisión final (paso 7 del flujo).
- Si la tarea es trivial (una línea, una pregunta), Opus responde directamente sin desplegar agentes.

## Memoria

Antes de responder sobre decisiones previas, trabajo ya hecho o por qué algo es como es, usa el skill `mempalace-recall` (busca en el palacio en vez de adivinar). Requiere el servidor `mempalace-mcp`; si no está conectado, dilo y no respondas de memoria del modelo. Para configurar o minar el palacio usa el skill `mempalace`.
<!-- setup-web:end -->
