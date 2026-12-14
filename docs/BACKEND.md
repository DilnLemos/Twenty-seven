# Backend (Cloudflare) — cómo se trabaja

Todo corre en Cloudflare: Astro sobre Workers, base de datos **D1**, fotos en **R2**. En local las tres cosas se simulan; no hace falta cuenta.

## Desarrollo local

```bash
cp .dev.vars.example .dev.vars   # contraseña del admin y secreto de sesión (no se sube al repo)
npm run db:reset                 # crea la base local con productos de prueba (apagar `astro dev` antes)
npm run dev                      # sitio en localhost:4321, admin en /admin/
npm run verify                   # tipos, ESLint y compilación
node scripts/verify.mjs http://localhost:4321   # pruebas de flujos (con la base recién reiniciada)
```

## Qué guarda cada tabla

| Tabla | Para qué |
|---|---|
| `products` | Catálogo. Una baja solo marca `active = 0`. |
| `clicks` | Clics a WhatsApp por producto y día (hora de Colombia). |
| `changes` | Cada alta, edición, cambio de precio o baja. Es la base del cobro del plan C: `src/config/billing.ts`. |
| `login_fails` | Intentos fallidos de ingreso: 5 por IP en 15 minutos y se bloquea. |

## Admin

- `/admin/ingreso/` → una sola contraseña (`ADMIN_PASSWORD`). Sesión de 7 días en cookie firmada (`SESSION_SECRET`).
- `/admin/` lista, `/admin/producto/` crear y editar, `/admin/reporte/` resumen del mes con el texto listo para WhatsApp.
- Toda escritura valida en el servidor (`src/lib/validate.ts`) y exige que la petición venga del mismo sitio.

## Antes del primer despliegue (pendiente)

1. Cuenta de Cloudflare **del cliente** y dominio validado.
2. Crear la base y el bucket (`cf deploy --mode production` los provisiona) y aplicar `migrations/` a la base remota.
3. Cargar `ADMIN_PASSWORD` y `SESSION_SECRET` reales con `--secrets-file`. Usar una contraseña larga: el admin queda en internet.
4. Revisar los servicios que el adaptador activa solo (Cloudflare Images y una KV `SESSION`) y confirmar que entran en el plan gratis.
5. `public/robots.txt` hoy bloquea todo el sitio (`Disallow: /`) y `site.isPrototype` mete `noindex`: quitar ambos al publicar.
