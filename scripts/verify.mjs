/**
 * Verificación end-to-end del prototipo (Playwright).
 * Uso: npm run build && npx astro preview --port 4322  (en otra terminal)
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
ctx.on('page', (p) => {
  p.on('console', (m) => m.type() === 'error' && consoleErrors.push(`${p.url()}: ${m.text()}`));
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

// ---------- 1. Catálogo y filtros ----------
await page.goto(`${BASE}/catalogo/`, { waitUntil: 'networkidle' });
const total = await page.locator('ul.grid > li').count();
ok('Catálogo muestra 40–60 productos', total >= 40 && total <= 60, `${total}`);

await page.getByRole('button', { name: 'Gorras', exact: true }).first().click();
await page.waitForTimeout(700);
ok('Filtro de categoría en URL', page.url().includes('categoria=gorras'), page.url());
const gorras = await page.locator('ul.grid > li').count();
ok('Filtro de categoría reduce resultados', gorras > 0 && gorras < total, `${gorras}`);

// Bottom sheet móvil: modalidad + talla + precio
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
ok('Chips de filtros activos', chipCount === 3, `${chipCount}`);
await page.getByRole('button', { name: /^Quitar filtro Hasta/ }).click();
await page.waitForTimeout(500);
ok('Quitar un chip actualiza la URL', !page.url().includes('max='), page.url());

// Talla (desde el sheet) y marca
await page.getByRole('button', { name: /Filtros/ }).first().click();
await sheet.getByRole('button', { name: 'Única', exact: true }).click();
await sheet.getByRole('button', { name: /^Ver \d+ resultado/ }).click();
await page.waitForTimeout(500);
ok('Filtro de talla en URL', page.url().includes('talla=%C3%9Anica') || page.url().includes('talla=Única'), page.url());

await page.getByRole('button', { name: 'Limpiar filtros' }).first().click();
await page.waitForTimeout(600);
ok('Limpiar filtros deja la URL sin parámetros', !new URL(page.url()).search, page.url());

// Búsqueda + estado vacío
await page.fill('#cat-search', 'zzzzzz');
await page.waitForTimeout(800);
ok('Búsqueda sin resultados muestra estado vacío con humor', await page.getByText('Nada por aquí, parce…').isVisible());
const emptyLink = await page.getByRole('link', { name: /te lo conseguimos/i }).first().getAttribute('href');
ok('Estado vacío enlaza al encargo', emptyLink?.startsWith('/encargos/'), emptyLink ?? '');
await page.fill('#cat-search', 'kilo');
await page.waitForTimeout(800);
const kilo = await page.locator('ul.grid > li').count();
ok('Búsqueda por texto (marca)', kilo > 0 && page.url().includes('q=kilo'), `${kilo}`);

// Orden por precio
await page.goto(`${BASE}/catalogo/?orden=precio-asc&categoria=calzado`, { waitUntil: 'networkidle' });
const prices = await page.locator('ul.grid > li .font-display').allTextContents();
const nums = prices.map((t) => Number(t.replace(/\D/g, ''))).filter(Boolean);
ok('Filtros leídos desde URL + orden ascendente', nums.length > 3 && nums.every((n, i) => i === 0 || n >= nums[i - 1]), nums.slice(0, 5).join(','));

// ---------- 2. Ficha y lista ----------
await page.goto(`${BASE}/producto/tenis-ruta-low/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Agregar a la lista' }).click();
ok('Pide talla antes de agregar', await page.getByText('Elige tu talla primero').isVisible());
await page.getByRole('radio', { name: 'Talla 41' }).click();
await page.getByRole('radio', { name: 'Negro' }).click();
await page.getByRole('button', { name: 'Agregar a la lista' }).click();
await page.waitForTimeout(900);
const pedirHref = await page.getByRole('link', { name: /Pedir ahora/ }).first().getAttribute('href');
const pedirText = decodeWa(pedirHref);
ok('Botón "Pedir ahora" con mensaje (talla y color)', pedirText.includes('Talla: 41') && pedirText.includes('Color: Negro'), pedirText.split('\n')[2]);

await page.goto(`${BASE}/producto/gorra-27-neon/`, { waitUntil: 'networkidle' });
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
ok('Mensaje único de WhatsApp al número configurado', waHref.startsWith('https://wa.me/573113799559?text='));
ok(
  'Mensaje bien codificado (tildes, emojis, saltos de línea, total)',
  msg.includes('Tenis Ruta Low') && msg.includes('Gorra 27 Neón') && msg.includes('👋') && msg.includes('\n') && msg.includes('$259.800') && msg.includes('Ciudad: Tuluá'),
);
console.log('\n--- Mensaje generado ---\n' + msg + '\n------------------------\n');
await drawer.getByRole('button', { name: 'Cerrar lista' }).click();

// Producto bajo pedido
await page.goto(`${BASE}/producto/running-pulso-x/`, { waitUntil: 'networkidle' });
ok('Bajo pedido: etiqueta y botón "Solicitar encargo"', (await page.getByText('Bajo pedido · ~3 días').first().isVisible()) && (await page.getByRole('link', { name: /Solicitar encargo/ }).first().isVisible()));
ok('Bajo pedido: precio "Desde"', await page.getByText(/^Desde \$249\.900$/).first().isVisible());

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

// ---------- 5. Admin ----------
await page.goto(`${BASE}/admin/`, { waitUntil: 'networkidle' });
await page.fill('#ad-name', 'Tenis Demo Reunión');
await page.fill('#ad-price', '199900');
await page.getByRole('button', { name: 'Publicar en el catálogo' }).click();
ok('Admin publica el producto', await page.getByText(/¡Listo en \d+:\d\d!/).isVisible());
await page.goto(`${BASE}/catalogo/?q=demo`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
ok('Producto del admin aparece en el catálogo', await page.getByText('Tenis Demo Reunión').first().isVisible());
await page.getByText('Tenis Demo Reunión').first().click();
await page.waitForLoadState('networkidle');
ok('Ficha del producto del admin', page.url().includes('/producto/?id=local-') && (await page.getByRole('heading', { name: 'Tenis Demo Reunión' }).isVisible()), page.url());
await page.goto(`${BASE}/admin/`, { waitUntil: 'networkidle' });
const rows = await page.locator('table tbody tr').count();
ok('Tabla de clics a WhatsApp por producto', rows >= 10, `${rows} filas`);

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
