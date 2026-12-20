# Backend (Cloudflare) — cómo se trabaja

Todo corre en Cloudflare: Astro sobre Workers, base de datos **D1**, fotos en **KV**. En local las tres cosas se simulan; no hace falta cuenta.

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

- `/admin/ingreso/` → usuario y contraseña (`ADMIN_USER` y `ADMIN_PASSWORD`); sin sesión, `/admin/*` responde 404. Sesión de 7 días en cookie firmada (`SESSION_SECRET`).
- `/admin/` lista, `/admin/producto/` crear y editar, `/admin/reporte/` resumen del mes con el texto listo para WhatsApp.
- Toda escritura valida en el servidor (`src/lib/validate.ts`) y exige que la petición venga del mismo sitio.

## Despliegue (publicado el 20-12-2026 en https://twentyseven.twentyseven27.workers.dev, sin dominio propio)

Estado: `npx cf deploy --dry-run --mode production` compila y revisa sin subir nada. El Worker queda con solo
`ASSETS`, `DB` (D1), `PHOTOS` (KV) y los secretos `ADMIN_USER`, `ADMIN_PASSWORD` y `SESSION_SECRET`. En `astro.config.mjs`
se desactivaron `imageService` (`passthrough`) y `session` (`false`): el adaptador crearía por su cuenta un
binding de Cloudflare Images y una KV `SESSION` que este sitio no usa.

### Lo que falta de otras personas
1. Cuenta de Cloudflare **del cliente** (plan gratis).
2. Dominio validado con el cliente.

### Pasos, en este orden
1. `npx cf login` con la cuenta del cliente.
2. Definir el usuario y generar dos secretos largos y guardarlos en un archivo `.env` fuera del repo (por ejemplo `~/t27-secrets.env`) con `ADMIN_USER=`, `ADMIN_PASSWORD=` y `SESSION_SECRET=`.
3. `site.url` en `src/config/site.ts` → dominio real. Lo usan el sitemap, los canónicos y Open Graph.
4. `npx cf deploy --mode production --secrets-file ~/t27-secrets.env`: crea la base `twentyseven` y el namespace KV de fotos y sube el Worker.
5. Aplicar `migrations/0001_init.sql` a la base remota (nunca el seed: son productos de prueba).
6. Probar en la URL `*.workers.dev`: ingreso al admin, crear un producto con foto, abrirlo en la tienda.
7. Conectar el dominio al Worker y volver a desplegar si cambió `site.url`.
8. Enviar `/sitemap.xml` en Search Console y crear el perfil de Empresa de Google.

### Pendiente de confirmar
- KV gratis: 1 GB, 1.000 escrituras y 100.000 lecturas al día (se reinician 00:00 UTC).
- Que el Worker en plan gratis alcance (100.000 peticiones al día; cada página pública lee la base).
- Fotos huérfanas en KV al borrar productos: no se limpian solas.

## Copias de seguridad
Dos capas. El repositorio es **público**: ninguna copia va al repo ni a GitHub Actions.

### Cuándo y dónde
- Corre `npm run backup` **cada mes al cerrar el cobro** y **antes de cambios grandes** (migraciones, carga masiva, cambiar el Worker).
- Crea `backups/AAAA-MM-DD/` (`products.json`, `changes.json`, `clicks.json`, `esquema.sql`, `resumen.json`) y `backups/fotos/` (todas las fotos de KV; solo baja las nuevas, así que cada corrida es rápida).
- Revisa `resumen.json`: los conteos deben coincidir con lo que ves en el admin.
- Copia a Google Drive la carpeta con fecha **y** `backups/fotos/`. `backups/` está en `.gitignore`.
- Solo lee (SELECT y lecturas de KV); `login_fails` no se respalda (es temporal).

### Errores recientes (≤ 7 días): Time Travel
D1 guarda 7 días de historial (plan gratis), sin configurar nada. **No cubre las fotos.**
1. Ver el marcador actual (solo lectura): `npx cf d1 time-travel get-bookmark <id-base>`.
2. Marcador de un minuto concreto: `npx cf d1 time-travel get-bookmark <id-base> --timestamp 2026-12-20T15:30:00Z`.
3. Restaurar: `npx cf d1 time-travel restore <id-base> --timestamp 2026-12-20T15:30:00Z` (o `--bookmark <marcador>`). Pide confirmación; `--dry-run` solo valida.
4. **Cuidado:** reemplaza toda la base; se pierde lo hecho después de ese momento. Anota antes el marcador actual (paso 1) para poder volver.

El id de la base sale de `npx cf d1 list` (nombre `twentyseven`).

### Desastre (base perdida o daño de más de 7 días)
1. Baja de Drive la carpeta con fecha y `fotos/` y déjalas juntas en `backups/` (`backups/AAAA-MM-DD/` y `backups/fotos/`).
2. Si hace falta, recrea la base y el namespace con el despliegue (paso 4 de «Pasos, en este orden»).
3. Aplica el esquema a la base vacía: `npx cf d1 migrations apply <id-base>`.
4. `npm run restore -- backups/AAAA-MM-DD`. Se niega si `products` tiene filas; reinserta las tres tablas y sube a KV las fotos que usan los productos y faltan.
5. Revisa el resultado impreso (`fotos_sin_archivo` debe quedar vacío) y abre la tienda y el admin.

Para probar sin tocar producción: añade `--local` (y `--persist-to <carpeta>` para usar otro estado local) a `backup` y `restore`.
