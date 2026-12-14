/**
 * Verificación end-to-end del prototipo (Playwright).
 * Uso: npm run db:reset && npx astro dev --port 4322  (en otra terminal)
 *      node scripts/verify.mjs [baseURL]
 * Prueba flujos, errores de consola y enlaces internos rotos.
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:4322';
const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail });
  console.log(`${cond ? '✔' : '✘'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const consoleErrors = [];
// Los 404 que la propia prueba provoca a propósito no cuentan como error de consola.
const expected404 = (m) => /status of 404/.test(m.text()) && /\/(catalogo\/bebes|producto\/no-existe)\//.test(m.location().url);
ctx.on('page', (p) => {
  p.on('console', (m) => m.type() === 'error' && !expected404(m) && consoleErrors.push(`${p.url()}: ${m.text()}`));
  p.on('pageerror', (e) => consoleErrors.push(`${p.url()}: ${e}`));
});
// No abrir WhatsApp real: capturar las ventanas nuevas
const popups = [];
ctx.on('page', (p) => {
  if (p.url().includes('wa.me') || p.url() === 'about:blank') popups.push(p);
});
await ctx.route(/wa\.me/, (route) => route.fulfill({ status: 200, body: 'wa' }));

const page = await ctx.newPage();
const decodeWa = (href) => decodeURIComponent(new URL(href).searchParams.get('text') ?? '');

// ---------- 1. Catálogo por sección y filtros ----------
// Requiere la base local con datos de prueba: npm run db:reset
await page.goto(`${BASE}/catalogo/`, { waitUntil: 'networkidle' });
ok('/catalogo/ redirige a Hombre', page.url().endsWith('/catalogo/hombre/'), page.url());
const total = await page.locator('ul.grid > li').count();
ok('Catálogo Hombre muestra sus productos', total === 9, `${total}`);
await page.goto(`${BASE}/catalogo/mujer/`, { waitUntil: 'networkidle' });
const mujer = await page.locator('ul.grid > li').count();
ok('Catálogo Mujer muestra solo los suyos', mujer === 6, `${mujer}`);
await page.goto(`${BASE}/catalogo/ninos/`, { waitUntil: 'networkidle' });
const ninos = await page.locator('ul.grid > li').count();
ok('Catálogo Niños muestra solo los suyos', ninos === 4, `${ninos}`);
const nf = await page.goto(`${BASE}/catalogo/bebes/`);
ok('Sección inexistente da 404', nf?.status() === 404, `${nf?.status()}`);

await page.goto(`${BASE}/catalogo/hombre/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Zapatos/ }).first().click();
await page.waitForTimeout(600);
const zap = await page.locator('ul.grid > li').count();
ok('Pestaña de categoría filtra y escribe la URL', zap === 5 && page.url().includes('categoria=zapatos'), `${zap} ${page.url()}`);
await page.getByRole('button', { name: /Filtros/ }).first().click();
await page.locator('dialog.sheet--bottom').getByRole('button', { name: '37', exact: true }).click();
await page.locator('dialog.sheet--bottom').getByRole('button', { name: /^Ver \d+ resultado/ }).click();
await page.waitForTimeout(600);
const t42 = await page.locator('ul.grid > li').count();
ok('Filtro de talla según el tipo (zapatos)', t42 >= 1 && t42 < zap && page.url().includes('talla=37'), `${t42}`);
await page.getByRole('button', { name: 'Limpiar filtros' }).first().click();
await page.waitForTimeout(600);
await page.getByRole('button', { name: /Filtros/ }).first().click();
const sheet = page.locator('dialog.sheet--bottom');
await sheet.waitFor({ state: 'visible' });
await sheet.getByRole('button', { name: /^Disponible$/ }).click();
await sheet.getByRole('button', { name: 'Hasta $70.000' }).click();
await sheet.getByRole('button', { name: /^Ver \d+ resultado/ }).click();
await page.waitForTimeout(700);
const u = new URL(page.url());
ok('Bottom sheet aplica modalidad y precio a la URL', u.searchParams.get('modalidad') === 'disponible' && u.searchParams.get('max') === '70000', u.search);
const chipCount = await page.getByRole('button', { name: /^Quitar filtro/ }).count();
ok('Chips de filtros activos', chipCount === 2, `${chipCount}`);
await page.getByRole('button', { name: /^Quitar filtro Hasta/ }).click();
await page.waitForTimeout(500);
ok('Quitar un chip actualiza la URL', !page.url().includes('max='), page.url());
await page.getByRole('button', { name: 'Limpiar filtros' }).first().click();
await page.waitForTimeout(600);
ok('Limpiar filtros deja la URL sin parámetros', !new URL(page.url()).search, page.url());

await page.fill('#cat-search', 'zzzzzz');
await page.waitForTimeout(800);
ok('Búsqueda sin resultados muestra estado vacío con humor', await page.getByText('Nada por aquí, parce…').isVisible());
const emptyLink = await page.getByRole('link', { name: /te lo conseguimos/i }).first().getAttribute('href');
ok('Estado vacío enlaza al encargo', emptyLink?.startsWith('/encargos/'), emptyLink ?? '');
await page.fill('#cat-search', 'gorra');
await page.waitForTimeout(800);
const gorras = await page.locator('ul.grid > li').count();
ok('Búsqueda por nombre', gorras === 2 && page.url().includes('q=gorra'), `${gorras}`);

await page.goto(`${BASE}/catalogo/hombre/?orden=precio-asc`, { waitUntil: 'networkidle' });
const prices = await page.locator('ul.grid > li .font-display').allTextContents();
const nums = prices.map((t) => Number(t.replace(/\D/g, ''))).filter(Boolean);
ok('Filtros leídos desde URL + orden ascendente', nums.length > 3 && nums.every((n, i) => i === 0 || n >= nums[i - 1]), nums.slice(0, 5).join(','));

// ---------- 2. Ficha y lista ----------
await page.goto(`${BASE}/producto/tenis-urbano-blanco/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Agregar a la lista' }).click();
ok('Pide la talla antes de agregar', await page.getByText('Elige tu talla primero').isVisible());
await page.getByRole('radio', { name: '42', exact: true }).click();
await page.getByRole('button', { name: 'Agregar a la lista' }).click();
await page.waitForTimeout(900);
const pedirHref = await page.getByRole('link', { name: /Pedir ahora/ }).first().getAttribute('href');
const pedirText = decodeWa(pedirHref);
ok('Botón "Pedir ahora" con nombre, talla, color, precio y enlace', pedirText.includes('*Tenis Urbano Blanco*') && pedirText.includes('Talla: 42 · Color: Blanco') && pedirText.includes('$189.900') && pedirText.includes('/producto/tenis-urbano-blanco/'), pedirText.split('\n')[2]);

await page.goto(`${BASE}/producto/gorra-27-negra/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Agregar a la lista' }).click();
await page.waitForTimeout(500);
await page.getByRole('button', { name: /Abrir lista de pedido/ }).click();
const drawer = page.locator('dialog.sheet--right').first();
await drawer.waitFor({ state: 'visible' });
const items = await drawer.locator('li').count();
ok('Lista de pedido con 2 productos', items === 2, `${items}`);
await drawer.locator('#ol-name').fill('Juan Prueba');
await drawer.locator('#ol-city').fill('Tuluá');
const waHref = await drawer.getByRole('link', { name: /Enviar pedido por WhatsApp/ }).getAttribute('href');
const msg = decodeWa(waHref);
ok('Mensaje único de WhatsApp al número configurado', waHref.startsWith('https://wa.me/573000000000?text='));
ok(
  'Mensaje bien codificado (tildes, emojis, saltos de línea, total)',
  msg.includes('Tenis Urbano Blanco') && msg.includes('Gorra 27 negra') && msg.includes('👋') && msg.includes('\n') && msg.includes('$249.800') && msg.includes('Ciudad: Tuluá') && msg.includes('Talla: 42 · Color: Blanco') && msg.includes('Talla: Ajustable'),
);
console.log('\n--- Mensaje generado ---\n' + msg + '\n------------------------\n');
await drawer.getByRole('button', { name: 'Cerrar lista' }).click();

// Producto bajo pedido
await page.goto(`${BASE}/producto/tenis-original-encargo/`, { waitUntil: 'networkidle' });
ok('Bajo pedido: etiqueta y botón "Solicitar encargo"', (await page.getByText('Bajo pedido · ~3 días').first().isVisible()) && (await page.getByRole('link', { name: /Solicitar encargo/ }).first().isVisible()));
ok('Bajo pedido: precio "Desde"', await page.getByText(/^Desde \$420\.000$/).first().isVisible());
const nop = await page.goto(`${BASE}/producto/no-existe/`);
ok('Producto inexistente da 404', nop?.status() === 404, `${nop?.status()}`);

// ---------- 3. Encargo ----------
await page.goto(`${BASE}/encargos/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Enviar encargo por WhatsApp' }).click();
const errs = await page.locator('.error').count();
ok('Encargo vacío muestra errores de validación', errs >= 5, `${errs} errores`);
await page.fill('#enc-model', 'Tenis retro caña alta blanco');
await page.fill('#enc-reference', 'no-es-url');
await page.selectOption('#enc-size', '42');
await page.fill('#enc-color', 'Blanco');
await page.fill('#enc-city', 'Cartago');
await page.fill('#enc-name', 'Ana Prueba');
await page.getByRole('button', { name: 'Enviar encargo por WhatsApp' }).click();
ok('Valida enlace de referencia', await page.getByText('El enlace debe empezar por').first().isVisible());
await page.fill('#enc-reference', 'https://ejemplo.com/tenis');
const [encPopup] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), page.getByRole('button', { name: 'Enviar encargo por WhatsApp' }).click()]);
ok('Encargo válido muestra confirmación', await page.getByText('¡Encargo listo!').isVisible());
const encHref = await page.getByRole('link', { name: 'Abrir WhatsApp' }).getAttribute('href');
const encMsg = decodeWa(encHref);
ok('Mensaje de encargo estructurado', encMsg.includes('*Marca y modelo:* Tenis retro caña alta blanco') && encMsg.includes('3 días hábiles') && encMsg.includes('Cartago'));
ok('Abre WhatsApp en ventana nueva', !!encPopup);
await encPopup?.close();

// ---------- 4. Gift Card ----------
await page.goto(`${BASE}/gift-cards/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Elegir Gift Card de $100.000' }).click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: 'Siguiente' }).click();
await page.getByRole('radio', { name: /Amor y Amistad/ }).click();
await page.getByRole('button', { name: 'Siguiente' }).click();
ok('Gift Card valida destinatario', await page.getByText('¿Para quién es?').last().isVisible());
await page.fill('#gc-to', 'Valen');
await page.fill('#gc-msg', 'Para que estrenes, parce');
const preview = await page.locator('#pedir [role="img"]').first().getAttribute('aria-label');
ok('Vista previa en vivo cambia con el texto y la ocasión', preview.includes('Valen') && preview.includes('Amor y Amistad') && preview.includes('$100.000'), preview);
await page.getByRole('button', { name: 'Siguiente' }).click();
await page.fill('#gc-from', 'Luis');
await page.fill('#gc-phone', '12345');
await page.getByRole('button', { name: 'Siguiente' }).click();
ok('Gift Card valida celular', await page.getByText('celular colombiano').isVisible());
await page.fill('#gc-phone', '3001234567');
await page.getByRole('button', { name: 'Siguiente' }).click();
const gcHref = await page.getByRole('link', { name: 'Generar mensaje de WhatsApp' }).getAttribute('href');
const gcMsg = decodeWa(gcHref);
ok('Mensaje de Gift Card', gcMsg.includes('*Valor:* $100.000') && gcMsg.includes('Amor y Amistad') && gcMsg.includes('Para que estrenes, parce') && gcMsg.includes('código único'));
// Valor libre bajo el mínimo
await page.goto(`${BASE}/gift-cards/`, { waitUntil: 'networkidle' });
await page.fill('#gc-custom', '20000');
await page.getByRole('button', { name: 'Siguiente' }).click();
ok('Valor libre respeta el mínimo', await page.getByText('El valor mínimo es $50.000').isVisible());

// ---------- 6. Enlaces internos y consola ----------
const visited = new Set();
const queue = ['/'];
const broken = [];
while (queue.length) {
  const path = queue.shift();
  if (visited.has(path)) continue;
  visited.add(path);
  const res = await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  if (!res || res.status() >= 400) {
    broken.push(`${path} (${res?.status()})`);
    continue;
  }
  const links = await page.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')));
  for (const l of links) {
    const clean = l.split('#')[0].split('?')[0];
    if (clean && !visited.has(clean) && !queue.includes(clean)) queue.push(clean);
  }
}
ok(`Sin enlaces internos rotos (${visited.size} rutas)`, broken.length === 0, broken.join(', '));
ok('Sin errores en consola', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' | '));

await browser.close();
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} pruebas OK`);
process.exit(failed.length ? 1 : 0);
