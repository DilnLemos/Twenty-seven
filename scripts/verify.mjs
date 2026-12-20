/**
 * Verificación end-to-end del sitio (Playwright).
 * Uso: npm run db:reset && npx astro dev --port 4322  (en otra terminal)
 *      node scripts/verify.mjs [baseURL]
 * Prueba flujos, errores de consola y enlaces internos rotos.
 */
import { chromium, request } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:4322';
// Mismas credenciales que .dev.vars (solo local).
const ADMIN_USER = process.env.ADMIN_USER ?? 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'cambia-esta-clave-local';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const results = [];
const ok = (name, cond, detail = '') => {
  results.push({ name, pass: !!cond, detail });
  console.log(`${cond ? '✔' : '✘'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const consoleErrors = [];
// Los 404 que la propia prueba provoca a propósito no cuentan como error de consola.
const expected404 = (m) => /status of 404/.test(m.text()) && /\/(catalogo\/bebes|producto\/no-existe|no-existe-404|producto\/producto-e2e[\w-]*)\//.test(m.location().url);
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
// Tema por sección: Hombre oscuro, Mujer claro, Niños amarillo (misma estructura, colores propios), sin desbordamiento a 390
const themeInfo = {};
for (const sec of ['hombre', 'mujer', 'ninos']) {
  await page.goto(`${BASE}/catalogo/${sec}/`, { waitUntil: 'networkidle' });
  themeInfo[sec] = await page.evaluate(() => {
    const root = document.querySelector('.catalog');
    const head = document.querySelector('.catalog .cat-head');
    return { theme: root?.getAttribute('data-theme'), headBg: head ? getComputedStyle(head).backgroundImage : '', page: root ? getComputedStyle(root).backgroundColor : '', over: document.documentElement.scrollWidth - innerWidth };
  });
}
ok('Catálogo: Hombre usa el tema oscuro', themeInfo.hombre.theme === 'dark', JSON.stringify(themeInfo.hombre));
ok('Catálogo: Mujer y Niños exponen su tema (distinto del de Hombre)', themeInfo.mujer.theme === 'light' && themeInfo.ninos.theme === 'yellow', `${themeInfo.mujer.theme} ${themeInfo.ninos.theme}`);
ok('Catálogo: el fondo de la cabecera difiere entre las tres secciones', new Set([themeInfo.hombre.headBg, themeInfo.mujer.headBg, themeInfo.ninos.headBg]).size === 3 && new Set([themeInfo.hombre.page, themeInfo.mujer.page, themeInfo.ninos.page]).size === 3);
ok('Catálogo: sin desbordamiento horizontal a 390 en las tres secciones', ['hombre', 'mujer', 'ninos'].every((k) => themeInfo[k].over <= 0), JSON.stringify(['hombre', 'mujer', 'ninos'].map((k) => themeInfo[k].over)));
{
  const anchos = [];
  for (const w of [390, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const sec of ['hombre', 'mujer', 'ninos']) {
      await page.goto(`${BASE}/catalogo/${sec}/`, { waitUntil: 'networkidle' });
      if ((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) > 0) anchos.push(`${sec}@${w}`);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  ok(`Catálogo: sin desbordamiento horizontal a 390, 1024 y 1440 en las tres secciones${anchos.length ? ' (falla: ' + anchos.join(', ') + ')' : ''}`, anchos.length === 0);
}
const nf = await page.goto(`${BASE}/catalogo/bebes/`);
ok('Sección inexistente da 404', nf?.status() === 404, `${nf?.status()}`);
{
  // Página 404 propia (Figma «404 — No encontrada»): un solo h1, salidas al inicio y al catálogo, sin desbordamiento.
  const res = [];
  for (const w of [390, 1440]) {
    await page.setViewportSize({ width: w, height: 900 });
    const r = await page.goto(`${BASE}/no-existe-404/`, { waitUntil: 'networkidle' });
    res.push({
      w,
      status: r?.status(),
      h1: await page.locator('main h1').count(),
      h1Text: (await page.locator('main h1').first().textContent())?.trim(),
      inicio: await page.locator('main a[href="/"]').count(),
      catalogo: await page.locator('main a[href="/catalogo/"]').count(),
      over: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      noindex: await page.locator('meta[name="robots"][content*="noindex"]').count(),
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  ok('404 propia: estado 404, un solo h1 y noindex', res.every((r) => r.status === 404 && r.h1 === 1 && r.noindex > 0), JSON.stringify(res));
  ok('404 propia: h1 «Este par se nos perdió» con enlaces al inicio y al catálogo', res.every((r) => /Este par se nos perdi/i.test(r.h1Text ?? '') && r.inicio > 0 && r.catalogo > 0), JSON.stringify(res));
  ok('404 propia: sin desbordamiento horizontal a 390 y 1440', res.every((r) => r.over <= 0), JSON.stringify(res.map((r) => r.over)));
}

await page.goto(`${BASE}/catalogo/hombre/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Zapatos/ }).first().click();
await page.waitForTimeout(600);
const zap = await page.locator('ul.grid > li').count();
ok('Pestaña de categoría filtra y escribe la URL', zap === 5 && page.url().includes('categoria=zapatos'), `${zap} ${page.url()}`);
await page.getByRole('button', { name: /Filtros/ }).first().click();
await page.locator('dialog.sheet--bottom').getByRole('button', { name: '37', exact: true }).click();
await page.locator('dialog.sheet--bottom').getByRole('button', { name: /^Ver \d+ producto/ }).click();
await page.waitForTimeout(600);
const t42 = await page.locator('ul.grid > li').count();
ok('Filtro de talla según el tipo (zapatos)', t42 >= 1 && t42 < zap && page.url().includes('talla=37'), `${t42}`);
await page.getByRole('button', { name: 'Limpiar filtros' }).first().click();
await page.waitForTimeout(600);
await page.getByRole('button', { name: /Filtros/ }).first().click();
const sheet = page.locator('dialog.sheet--bottom');
await sheet.waitFor({ state: 'visible' });
await sheet.getByRole('checkbox', { name: 'Entrega inmediata' }).click();
await sheet.getByRole('button', { name: /^Ver \d+ producto/ }).click();
await page.waitForTimeout(700);
const u = new URL(page.url());
ok('Bottom sheet aplica la disponibilidad a la URL', u.searchParams.get('modalidad') === 'disponible', u.search);
const chipCount = await page.getByRole('button', { name: /^Quitar filtro/ }).count();
ok('Chips de filtros activos', chipCount === 1, `${chipCount}`);
await page.getByRole('button', { name: /^Quitar filtro Entrega inmediata/ }).click();
await page.waitForTimeout(500);
ok('Quitar un chip actualiza la URL', !page.url().includes('modalidad='), page.url());
await page.getByRole('button', { name: /^Gorras/ }).first().click();
await page.waitForTimeout(500);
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
const prices = await page.locator('ul.grid > li [data-price]').allTextContents();
const nums = prices.map((t) => Number(t.replace(/\D/g, ''))).filter(Boolean);
ok('Filtros leídos desde URL + orden ascendente', nums.length > 3 && nums.every((n, i) => i === 0 || n >= nums[i - 1]), nums.slice(0, 5).join(','));

// Sin filtros de precio ni de color; el carrusel de la cabecera; URLs viejas no rompen
await page.goto(`${BASE}/catalogo/hombre/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Filtros/ }).first().click();
const sheetTxt = await page.locator('dialog.sheet--bottom').innerText();
ok('Filtros: no hay controles de precio ni de color', !/Precio|Color|Mínimo|Máximo|Hasta \$/.test(sheetTxt) && (await page.locator('dialog.sheet--bottom input[inputmode="numeric"]').count()) === 0, sheetTxt.replace(/\s+/g, ' ').slice(0, 80));
await page.locator('dialog.sheet--bottom').getByRole('button', { name: 'Cerrar filtros' }).click();
const car = page.locator('.shoe-carousel');
ok('Carrusel: región accesible y sin ul.grid propia', (await car.getAttribute('aria-roledescription')) === 'carrusel' && (await car.locator('ul').count()) === 0);
const slots = await page.locator('.shoe-slot:not([data-pos="off"])').count();
ok('Carrusel: 3 slots visibles (1 central + 2 laterales)', slots === 3 && (await page.locator('.shoe-slot[data-pos="center"]').count()) === 1, `${slots}`);
const side = await page.locator('.shoe-slot[data-pos="side"]').first().evaluate((e) => {
  const c = getComputedStyle(e);
  return { filter: c.filter, scale: new DOMMatrix(c.transform).a, op: Number(c.opacity), aria: e.getAttribute('aria-hidden'), tab: e.getAttribute('tabindex') };
});
ok('Carrusel: el lateral va difuminado, más chico y translúcido, fuera del tabulador', side.filter !== 'none' && side.filter.includes('blur') && side.scale < 1 && side.op < 1 && side.aria === 'true' && side.tab === '-1', JSON.stringify(side));
const ctr = await page.locator('.shoe-slot[data-pos="center"]').evaluate((e) => ({ f: getComputedStyle(e).filter, s: new DOMMatrix(getComputedStyle(e).transform).a }));
ok('Carrusel: el central es nítido y a tamaño completo', ctr.f.includes('blur(0px)') && ctr.s === 1, JSON.stringify(ctr));
const nameBefore = await car.locator('p a').first().innerText();
await page.getByRole('button', { name: 'Producto siguiente' }).click();
await page.waitForTimeout(900);
const nameAfter = await car.locator('p a').first().innerText();
ok('Carrusel: la flecha siguiente cambia el producto central y su enlace a la ficha', nameAfter !== nameBefore && (await car.locator('p a').first().getAttribute('href'))?.startsWith('/producto/'), `${nameBefore} → ${nameAfter}`);
await car.focus();
await page.keyboard.press('ArrowLeft');
await page.waitForTimeout(900);
ok('Carrusel: la flecha ← del teclado vuelve al anterior', (await car.locator('p a').first().innerText()) === nameBefore);
for (const w of [390, 1024]) {
  await page.setViewportSize({ width: w, height: 900 });
  await page.waitForTimeout(300);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(`Catálogo sin desbordamiento horizontal a ${w}`, sw <= 0, `${sw}`);
}
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/catalogo/hombre/?precio=10-20&color=rojo&min=100&max=5000`, { waitUntil: 'networkidle' });
ok('?precio=/?color=/?min=/?max= en la URL se ignoran', (await page.locator('ul.grid > li').count()) === 9 && (await page.getByRole('button', { name: /^Quitar filtro/ }).count()) === 0);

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
const drawer = page.locator('dialog.sheet--cart').first();
await drawer.waitFor({ state: 'visible' });
await page.waitForTimeout(450); // fin de la animación de entrada de la hoja
const items = await drawer.locator('li').count();
ok('Lista de pedido con 2 productos', items === 2, `${items}`);
const dBox = await drawer.evaluate((d) => { const r = d.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: innerHeight, w: innerWidth, sw: document.documentElement.scrollWidth }; });
ok('Carrito en móvil 390: hoja inferior anclada abajo, ≤90dvh y ancho completo', Math.abs(dBox.bottom - dBox.h) < 1 && dBox.top >= dBox.h * 0.1 - 1 && dBox.left === 0 && dBox.right === dBox.w, JSON.stringify(dBox));
ok('Carrito en móvil: sin desbordamiento horizontal con el panel abierto', dBox.sw <= dBox.w);
const pedirBox = await drawer.getByRole('link', { name: /Pedir por WhatsApp/ }).boundingBox();
ok('Carrito: el botón de pedir queda visible dentro del panel', pedirBox && pedirBox.y + pedirBox.height <= dBox.h + 1);
await drawer.locator('#ol-name').fill('Juan Prueba');
await drawer.locator('#ol-city').fill('Tuluá');
const waHref = await drawer.getByRole('link', { name: /Pedir por WhatsApp/ }).getAttribute('href');
const msg = decodeWa(waHref);
ok('Mensaje único de WhatsApp al número configurado', waHref.startsWith('https://wa.me/573113799559?text='));
ok(
  'Mensaje bien codificado (tildes, emojis, saltos de línea, total)',
  msg.includes('Tenis Urbano Blanco') && msg.includes('Gorra 27 negra') && msg.includes('👋') && msg.includes('\n') && msg.includes('$249.800') && msg.includes('Ciudad: Tuluá') && msg.includes('Talla: 42 · Color: Blanco') && msg.includes('Talla: Ajustable'),
);
console.log('\n--- Mensaje generado ---\n' + msg + '\n------------------------\n');
ok('Carrito: el enlace de WhatsApp no menciona anticipo', !/anticipo/i.test(msg));
const totalTxt = await drawer.locator('dd').last().innerText();
ok('Carrito: total estimado correcto', totalTxt.replace(/\s/g, '') === '$249.800', totalTxt);
await drawer.getByRole('button', { name: /^Agregar uno de Gorra 27 negra/ }).click();
ok('Carrito: + cambia la cantidad y el total', (await drawer.locator('dd').last().innerText()).replace(/\s/g, '') !== '$249.800');
await drawer.getByRole('button', { name: /^Quitar uno de Gorra 27 negra/ }).click();
ok('Carrito: − devuelve cantidad y total', (await drawer.locator('dd').last().innerText()).replace(/\s/g, '') === '$249.800');
await page.keyboard.press('Escape');
await drawer.waitFor({ state: 'hidden' });
ok('Carrito: Escape cierra el panel', !(await drawer.isVisible()));
ok('Carrito: al cerrar el foco vuelve al botón del header', await page.evaluate(() => document.activeElement?.id === 'order-list-btn'));
await page.locator('#order-list-btn').click();
await drawer.waitFor({ state: 'visible' });
await drawer.getByRole('button', { name: 'Cerrar lista' }).click();
await drawer.waitFor({ state: 'hidden' });

// Producto bajo pedido
await page.goto(`${BASE}/producto/tenis-original-encargo/`, { waitUntil: 'networkidle' });
ok('Bajo pedido: etiqueta y botón "Solicitar encargo"', (await page.getByText('Bajo pedido · ~3 días').first().isVisible()) && (await page.getByRole('link', { name: /Solicitar encargo/ }).first().isVisible()));
ok('Bajo pedido: precio "Desde"', await page.getByText(/^Desde \$420\.000$/).first().isVisible());
const nop = await page.goto(`${BASE}/producto/no-existe/`);
ok('Producto inexistente da 404', nop?.status() === 404, `${nop?.status()}`);

// ---------- 3. Encargo ----------
await page.goto(`${BASE}/encargos/`, { waitUntil: 'networkidle' });
ok('Encargo: Originales viene marcado y avisa ~7 días', (await page.getByRole('radio', { name: /^Original/ }).isChecked()) && (await page.getByText('7 días hábiles (originales)').isVisible()));
await page.getByRole('radio', { name: /Calzado AAA/ }).check();
ok('Encargo: al elegir AAA el aviso cambia a 3 días', await page.getByText('3 días hábiles (calzado aaa)').isVisible());
await page.getByRole('radio', { name: /^Original/ }).check();
await page.getByRole('button', { name: 'Enviar encargo por WhatsApp' }).click();
const errs = await page.locator('form [id$="-err"]').count();
ok('Encargo vacío muestra errores de validación', errs >= 6, `${errs} errores`);
await page.getByRole('radio', { name: /Calzado AAA/ }).check();
await page.fill('#enc-brand', 'Nike');
await page.fill('#enc-model', 'Retro caña alta blanco');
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
ok('Mensaje de encargo con tipo AAA, marca, modelo y ~3 días', encMsg.includes('calzado AAA') && encMsg.includes('*Marca:* Nike') && encMsg.includes('*Modelo:* Retro caña alta blanco') && encMsg.includes('3 días hábiles') && encMsg.includes('Cartago'), encMsg);
ok('Abre WhatsApp en ventana nueva', !!encPopup);
await encPopup?.close();
ok('Encargo: el mensaje no incluye presupuesto', !/presupuesto/i.test(encMsg) && !/presupuesto/i.test(decodeURIComponent(encHref)));

// Página de encargos: sin campo «Presupuesto», sin desbordamiento, ayuda de talla fiel al Figma
await page.goto(`${BASE}/encargos/`, { waitUntil: 'networkidle' });
ok('Encargos: no existe el campo «Presupuesto»', (await page.locator('#enc-budget').count()) === 0 && (await page.getByText(/presupuesto/i).count()) === 0);
ok('Encargos: un solo H1', (await page.locator('h1').count()) === 1);
ok('Encargos: 3 pasos del encargo', (await page.locator('#encargos-title').locator('xpath=ancestor::section[1]').locator('ol > li').count()) === 3);
ok('Encargos: formulario sin la palabra «anticipo»', (await page.locator('main, body').first().innerText()).toLowerCase().includes('anticipo') === false);
const talla = page.locator('section#ayuda-talla');
ok('Ayuda de talla: id y aria-labelledby', (await talla.count()) === 1 && (await talla.getAttribute('aria-labelledby')) === 'talla-title' && (await page.locator('#talla-title').innerText()).replace(/\s+/g, ' ').toLowerCase().includes('¿no sabes tu talla?'));
ok('Ayuda de talla: 4 pasos', (await talla.locator('ol > li').count()) === 4);
const tablaDet = talla.locator('details');
ok('Ayuda de talla: acordeón de la tabla EUR ↔ CM cerrado y con tabla', (await tablaDet.count()) === 1 && !(await tablaDet.evaluate((d) => d.open)) && (await tablaDet.locator('table').count()) === 1);
await tablaDet.locator('summary').click();
ok('Ayuda de talla: el acordeón abre', await tablaDet.evaluate((d) => d.open));
for (const w of [390, 1024]) {
  await page.setViewportSize({ width: w, height: 844 });
  await page.waitForTimeout(150);
  ok(`Encargos: sin desbordamiento horizontal a ${w}px`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${await page.evaluate(() => document.documentElement.scrollWidth)}`);
}
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(150);
const formW = await page.locator('form[aria-labelledby="encargo-form-title"]').evaluate((f) => f.getBoundingClientRect().width);
ok('Encargos: formulario ancho en escritorio (≥ 640 px a 1440)', formW >= 640, `${Math.round(formW)}px`);
await page.setViewportSize({ width: 390, height: 844 });

// ---------- 4. Contacto, Cómo comprar y Gift Cards: secciones de la portada (sin páginas aparte) ----------
{
  const anclas = { contacto: ['/contacto', '/contacto/', '/#tienda'], 'cómo comprar': ['/como-comprar', '/como-comprar/', '/#como-comprar'], 'gift cards': ['/gift-cards', '/gift-cards/', '/#gift-card'] };
  for (const [, [sinBarra, conBarra, ancla]] of Object.entries(anclas)) {
    for (const ruta of [sinBarra, conBarra]) {
      const r = await page.request.get(`${BASE}${ruta}`, { maxRedirects: 0 });
      ok(`Redirección ${ruta} → ${ancla}`, [301, 308].includes(r.status()) && r.headers()['location']?.replace(BASE, '') === ancla, `${r.status()} ${r.headers()['location']}`);
    }
  }
  const smx = await (await page.request.get(`${BASE}/sitemap.xml`)).text();
  ok('sitemap.xml no incluye /contacto/, /como-comprar/ ni /gift-cards/', !/\/(contacto|como-comprar|gift-cards)\//.test(smx));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const hdr = (h) => page.locator(`header a[href="${h}"]`).count();
  ok('Header y menú móvil enlazan Contacto y Cómo comprar a las anclas', (await hdr('/#tienda')) === 2 && (await hdr('/#como-comprar')) === 2 && (await page.locator('header a[href^="/contacto"], header a[href^="/como-comprar"], header a[href^="/gift-cards"]').count()) === 0);
  ok('Los enlaces a anclas del header no llevan aria-current', (await page.locator('header a[href^="/#"][aria-current]').count()) === 0);
  ok('Las tres secciones de la portada tienen su ancla', (await page.locator('section#tienda[aria-labelledby="tienda-title"], section#como-comprar[aria-labelledby="como-comprar-title"], section#gift-card[aria-labelledby="gift-title"]').count()) === 3);
  const vc = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const vp = await vc.newPage();
  for (const [ancla, titulo, nombre] of [['tienda', '#tienda-title', 'Contacto'], ['como-comprar', '#como-comprar-title', 'Cómo comprar']]) {
    await vp.goto(`${BASE}/encargos/`, { waitUntil: 'networkidle' });
    await vp.locator('header nav[aria-label="Principal"]').getByRole('link', { name: nombre, exact: true }).click();
    await vp.waitForURL(`${BASE}/#${ancla}`);
    await vp.waitForTimeout(400);
    const m = await vp.evaluate((sel) => ({ top: document.querySelector(sel).getBoundingClientRect().top, hdr: document.querySelector('header').getBoundingClientRect().bottom }), titulo);
    ok(`Navbar «${nombre}» lleva a /#${ancla} con el título bajo el header`, m.top >= m.hdr - 1, `título ${Math.round(m.top)} / header ${Math.round(m.hdr)}`);
  }
  await vp.goto(`${BASE}/#gift-card`, { waitUntil: 'networkidle' });
  await vp.waitForTimeout(400);
  const mg = await vp.evaluate(() => ({ top: document.querySelector('#gift-title').getBoundingClientRect().top, hdr: document.querySelector('header').getBoundingClientRect().bottom }));
  ok('/#gift-card deja el título de la sección bajo el header', mg.top >= mg.hdr - 1, `${Math.round(mg.top)} / ${Math.round(mg.hdr)}`);
  await vc.close();
}

// ---------- 4b. SEO ----------
await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
const homeTitle = await page.title();
ok('Inicio: título de la guía SEO (≤ 60)', homeTitle === 'TwentySeven | Tenis y calzado urbano en Roldanillo' && homeTitle.length <= 60, homeTitle);
const homeDesc = await page.locator('meta[name="description"]').getAttribute('content');
ok('Inicio: meta descripción (≤ 155)', homeDesc.startsWith('Tenis originales y AAA') && homeDesc.length <= 155, `${homeDesc.length}`);
const h1s = await page.locator('h1').allTextContents();
ok('Inicio: un solo H1 con la palabra clave', h1s.length === 1 && h1s[0].includes('tenis y calzado urbano en Roldanillo'), h1s.join(' | '));
await page.locator('#productos-title').scrollIntoViewIfNeeded();
await page.locator('astro-island[component-url*="ProductShowcase"]:not([ssr])').waitFor({ state: 'attached' });
ok('Productos: 8 tarjetas con botón «+» en la sección Nuestros productos', (await page.locator('.cards-grid > li').count()) === 8 && (await page.getByRole('button', { name: /Agregar .* a la lista/ }).count()) === 8);
await page.getByRole('button', { name: 'Mujer', exact: true }).click();
ok('Productos: la pestaña Mujer cambia el listado y su enlace', (await page.locator('.cards-grid').getAttribute('aria-label')) === 'Productos de Mujer' && (await page.locator('a[href="/catalogo/mujer/"]', { hasText: 'Ver todo el catálogo' }).count()) === 1);
await page.getByRole('button', { name: 'Hombre', exact: true }).click();
await page.getByRole('button', { name: 'Bajo pedido', exact: true }).click();
ok('Productos: el filtro Bajo pedido solo deja productos bajo pedido', (await page.locator('.cards-grid > li').count()) === (await page.locator('.cards-grid > li', { hasText: 'Bajo pedido' }).count()));
await page.getByRole('button', { name: 'Todo', exact: true }).click();
const antes = await page.evaluate(() => JSON.parse(localStorage.getItem('t27:lista') || '[]').length);
await page.getByRole('button', { name: /Agregar .* a la lista/ }).first().click();
await page.locator('dialog[open] button[role="radio"]').first().waitFor();
await page.locator('dialog[open]').getByRole('button', { name: 'Agregar a la lista' }).click();
ok('Productos: el selector rápido exige color y talla', (await page.locator('dialog[open] [role="alert"]').count()) === 1);
await page.locator('dialog[open] [role="radiogroup"][aria-label="Color"] button').first().click();
await page.locator('dialog[open] [role="radiogroup"][aria-label="Talla"] button').first().click();
await page.locator('dialog[open]').getByRole('button', { name: 'Agregar a la lista' }).click();
await page.locator('dialog[open]').waitFor({ state: 'detached' });
ok('Productos: el «+» agrega el producto a la lista sin salir de la página', (await page.evaluate(() => JSON.parse(localStorage.getItem('t27:lista') || '[]').length)) === antes + 1 && new URL(page.url()).pathname === '/');
ok('Inicio: sin desbordamiento horizontal', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
{
  const anchos = [];
  for (const w of [320, 820, 1024, 1280, 1440]) {
    const c = await browser.newContext({ viewport: { width: w, height: 900 } });
    const pg = await c.newPage();
    await pg.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    if (!(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) anchos.push(w);
    await c.close();
  }
  ok(`Inicio: sin desbordamiento horizontal a 320, 820, 1024, 1280 y 1440 px${anchos.length ? ' (falla en ' + anchos.join(', ') + ')' : ''}`, anchos.length === 0);
}
ok('Compra en tres pasos: tres pasos y enlace al catálogo', (await page.locator('#como-comprar-title').innerText()).toLowerCase().includes('tres pasos') && (await page.locator('section[aria-labelledby="como-comprar-title"] ol > li h3').count()) === 3 && (await page.locator('section[aria-labelledby="como-comprar-title"] a[href="/catalogo/"]').count()) === 1);
await page.mouse.move(400, 400);
await page.locator('#order-list-btn').click();
await page.locator('dialog[open]').waitFor();
ok('Cursor: con un panel abierto vuelve el cursor nativo y se oculta el punto', await page.evaluate(() => getComputedStyle(document.documentElement).cursor === 'auto' && getComputedStyle(document.querySelector('.cursor-dot')).opacity === '0'));
await page.keyboard.press('Escape');
await page.locator('dialog[open]').waitFor({ state: 'detached' });
ok('Comunidad: tres reels y enlaces a Instagram y TikTok', (await page.locator('ul[aria-label^="Reels destacados"] > li').count()) === 3 && (await page.locator('section[aria-labelledby="comunidad-title"] a[href*="instagram.com"]').count()) === 4 && (await page.locator('section[aria-labelledby="comunidad-title"] a[href*="tiktok.com"]').count()) === 1);
ok('Comunidad: cada reel con preload=none y portada', (await page.locator('ul[aria-label^="Reels destacados"] video[preload="none"][poster]').count()) === 3);
await page.locator('#gift-title').scrollIntoViewIfNeeded();
await page.locator('astro-island[component-url*="GiftCardSection"]:not([ssr])').waitFor({ state: 'attached' });
ok('Gift Card: sección con su h2 y enlace de WhatsApp con el valor por defecto', (await page.locator('section[aria-labelledby="gift-title"] h2#gift-title').count()) === 1 && decodeURIComponent((await page.locator('section[aria-labelledby="gift-title"] a[href*="wa.me"]').getAttribute('href')) || '').includes('100.000'));
await page.locator('section[aria-labelledby="gift-title"]').getByRole('radio', { name: '$200.000' }).click();
ok('Gift Card: al elegir $200.000 el enlace de WhatsApp cambia de valor', decodeURIComponent((await page.locator('section[aria-labelledby="gift-title"] a[href*="wa.me"]').getAttribute('href')) || '').includes('200.000'));
{
  const sec = page.locator('section[aria-labelledby="tienda-title"]');
  ok('Tienda física: h2 único y dirección real en el texto', (await page.locator('h2#tienda-title').count()) === 1 && /Calle 9A/.test(await sec.innerText()) && /Roldanillo/.test(await sec.innerText()));
  const href = await sec.locator('a[href*="wa.me"]').first().getAttribute('href');
  ok('Tienda física: el botón de WhatsApp apunta al número de la tienda', !!href && href.startsWith('https://wa.me/573113799559'));
}
{
  const sec = page.locator('section[aria-labelledby="encargo-title"]');
  ok('Encargo: h2 único y enlace a /encargos/', (await page.locator('h2#encargo-title').count()) === 1 && (await sec.locator('a[href="/encargos/"]').count()) >= 1);
  ok('Encargo: botón de WhatsApp a wa.me', (await sec.locator('a[href^="https://wa.me/"]').count()) === 1);
}
ok('Portada: tres diapositivas con la foto de cada sección y su alt', (await page.locator('[data-slide]').count()) === 3 && (await page.locator('[data-slide] img[alt$="para mujer – TwentySeven Roldanillo"]').count()) === 1 && (await page.locator('[data-slide] img[alt$="para niños – TwentySeven Roldanillo"]').count()) === 1);
await page.locator('[data-dot="1"]').click();
ok('Portada: el punto cambia a la diapositiva de Mujer', await page.locator('[data-slide].is-active').getAttribute('aria-label').then((l) => l === '2 de 3'));
ok('Portada: el botón de Mujer lleva al catálogo de mujer', (await page.locator('[data-slide].is-active a[href="/catalogo/mujer/"]').count()) === 1);
ok('Páginas públicas indexables (sin noindex)', (await page.locator('meta[name="robots"]').count()) === 0);
const robots = await (await page.request.get(`${BASE}/robots.txt`)).text();
ok('robots.txt permite el sitio y bloquea admin y API', /Allow: \/\s/.test(robots) && robots.includes('Disallow: /admin/') && robots.includes('Disallow: /api/') && robots.includes('Sitemap:'));
const sm = await page.request.get(`${BASE}/sitemap.xml`);
const smText = await sm.text();
ok(
  'sitemap.xml con secciones, productos y fotos, sin admin',
  sm.status() === 200 && (sm.headers()['content-type'] ?? '').includes('xml') && smText.includes('/catalogo/hombre/') && smText.includes('/catalogo/ninos/') && smText.includes('/producto/tenis-urbano-blanco/') && smText.includes('<image:loc>') && !smText.includes('/admin') && !smText.includes('acerca-del-prototipo'),
);
await page.goto(`${BASE}/producto/tenis-urbano-blanco/`, { waitUntil: 'domcontentloaded' });
ok('Ficha: título con producto y público', (await page.title()) === 'Tenis Urbano Blanco para hombre | TwentySeven', await page.title());
const lds = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t)['@type']);
ok('Ficha: datos estructurados Product, BreadcrumbList y ShoeStore', ['Product', 'BreadcrumbList', 'ShoeStore'].every((t) => lds.includes(t)), lds.join(','));
ok('Ficha: alt de la foto con producto, público y tienda', (await page.locator('main img').first().getAttribute('alt')) === 'Tenis Urbano Blanco para hombre – TwentySeven Roldanillo');
await page.goto(`${BASE}/catalogo/mujer/`, { waitUntil: 'domcontentloaded' });
ok('Catálogo: título con la palabra clave y el público', (await page.title()).startsWith('Tenis y calzado para mujer en Roldanillo'), await page.title());

// ---------- 5. Admin y estadísticas ----------
{
  const fc = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const fp = await fc.newPage();
  await fp.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const foot = fp.locator('footer');
  ok('Pie: navegación y sección con nombre', (await foot.count()) === 1 && (await foot.locator('nav[aria-labelledby="pie-tienda"]').count()) === 1 && (await foot.locator('section[aria-labelledby="pie-visitanos"]').count()) === 1);
  ok('Pie: enlaces de Tienda', (await foot.locator('nav[aria-labelledby="pie-tienda"] a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))).join() === '/catalogo/,/encargos/,/#gift-card,/#como-comprar,/#tienda');
  ok('Pie: WhatsApp, Instagram y TikTok', (await foot.locator('a[href*="wa.me"]').count()) === 1 && (await foot.locator('a[href*="instagram.com"]').count()) === 1 && (await foot.locator('a[href*="tiktok.com"]').count()) === 1);
  ok('Pie: dirección real, sin aviso de prototipo ni enlace al admin', (await foot.locator('address').innerText()).includes('Roldanillo') && !(await foot.innerText()).includes('Prototipo') && (await foot.locator('a[href^="/admin"]').count()) === 0);
  await fc.close();
}
const anon = await request.newContext({ baseURL: BASE });
const r1 = await anon.get('/admin/', { maxRedirects: 0 });
ok('Admin sin sesión responde 404 (no se revela)', r1.status() === 404, `${r1.status()}`);
const r2 = await anon.post('/api/admin/productos', { data: {}, headers: { origin: BASE } });
ok('API del admin sin sesión responde 401', r2.status() === 401, `${r2.status()}`);
const r3 = await anon.post('/api/clics', { data: { slugs: ['tenis-urbano-blanco'] }, headers: { origin: 'https://otro.example' } });
ok('Escritura desde otro origen se rechaza', r3.status() === 403, `${r3.status()}`);
await anon.dispose();

await page.goto(`${BASE}/admin/ingreso/`, { waitUntil: 'networkidle' });
await page.fill('#usuario', ADMIN_USER);
await page.fill('#clave', 'clave-incorrecta');
await page.getByRole('button', { name: 'Entrar' }).click();
await page.waitForURL(/e=clave/);
ok('Clave incorrecta muestra el error', await page.getByText('Usuario o contraseña incorrectos.').isVisible());
await page.fill('#usuario', ADMIN_USER);
await page.fill('#clave', ADMIN_PASSWORD);
await page.getByRole('button', { name: 'Entrar' }).click();
await page.waitForURL(/\/admin\/$/);
ok('Ingreso correcto lleva a la lista', await page.getByRole('heading', { name: 'Productos' }).isVisible());
const changesNow = async () => Number((await page.getByRole('status').filter({ hasText: 'por cobrar' }).first().innerText()).match(/(\d+) cambio/)?.[1]);
const before = await changesNow();

// Crear
await page.goto(`${BASE}/admin/producto/`, { waitUntil: 'networkidle' });
await page.setInputFiles('#pf-foto', { name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
await page.getByText('Foto lista.').waitFor();
await page.fill('#pf-nombre', 'Producto E2E');
await page.fill('#pf-precio', '99900');
const form = page.locator('form');
await form.getByRole('radio', { name: 'Hombre' }).click();
await form.getByRole('radio', { name: 'Zapatos' }).click();
await form.getByRole('button', { name: '42', exact: true }).click();
await form.getByRole('button', { name: 'Negro' }).click();
ok('Vista previa de la tarjeta', await page.getByRole('complementary').getByText('Producto E2E').isVisible());
await form.getByRole('button', { name: 'Publicar producto' }).click();
await page.waitForURL(/\/admin\/$/);
ok('Producto nuevo aparece en la lista', await page.getByText('Producto E2E').first().isVisible());
ok('El alta suma un cambio', (await changesNow()) === before + 1, `${before} → ${await changesNow()}`);

// Público: catálogo, foto en KV y clic a WhatsApp
await page.goto(`${BASE}/catalogo/hombre/?q=e2e`, { waitUntil: 'networkidle' });
ok('El producto nuevo aparece en el catálogo público', (await page.locator('ul.grid > li').count()) === 1);
const photo = await page.locator('ul.grid img').first().getAttribute('src');
const photoRes = await page.request.get(`${BASE}${photo}`);
ok('La foto lleva el nombre del producto en la URL', /\/fotos\/p\/[0-9a-f-]{36}\/producto-e2e[a-z0-9-]*\.webp$/.test(photo ?? ''), photo ?? '');
ok('La foto se sirve desde KV', photoRes.status() === 200 && (photoRes.headers()['content-type'] ?? '').startsWith('image/'), `${photo} ${photoRes.status()}`);
await page.locator('ul.grid a').first().click();
await page.waitForLoadState('networkidle');
const [beacon] = await Promise.all([
  page.waitForRequest((r) => r.url().includes('/api/clics')),
  page.getByRole('link', { name: /Pedir ahora/ }).first().click(),
]);
const e2eSlug = JSON.parse(beacon.postData() ?? '{}').slugs?.[0] ?? '';
ok('Pedir ahora registra el clic en el servidor', beacon.method() === 'POST' && e2eSlug.startsWith('producto-e2e'), e2eSlug);

// Editar precio, cambiar modalidad y eliminar
await page.goto(`${BASE}/admin/`, { waitUntil: 'networkidle' });
const row = page.locator('li', { hasText: 'Producto E2E' }).first();
await row.getByRole('link', { name: 'Editar' }).click();
await page.waitForLoadState('networkidle');
await page.fill('#pf-precio', '109900');
await page.getByRole('button', { name: 'Guardar cambios' }).click();
await page.waitForURL(/\/admin\/$/);
ok('Editar el precio queda guardado', await page.getByText(/\$109\.900/).first().isVisible());
// Esperar a que React active la lista: un clic antes de eso no hace nada.
await page.waitForFunction(() => ![...document.querySelectorAll('astro-island')].some((i) => i.hasAttribute('ssr')));
await page.locator('li', { hasText: 'Producto E2E' }).first().getByRole('button', { name: /Cambiar modalidad/ }).click();
await page.waitForLoadState('networkidle');
ok(
  'Un toque cambia la modalidad',
  await page
    .locator('li', { hasText: 'Producto E2E' })
    .first()
    .getByRole('button', { name: /Ahora: Bajo pedido/ })
    .waitFor({ state: 'visible', timeout: 5000 })
    .then(() => true, () => false),
);
await page.locator('li', { hasText: 'Producto E2E' }).first().getByRole('button', { name: 'Eliminar' }).click();
await page.getByRole('button', { name: 'Sí, eliminar' }).click();
await page.getByText('Producto E2E').first().waitFor({ state: 'detached' });
ok('Eliminar quita el producto de la lista', (await page.getByText('Producto E2E').count()) === 0);
ok('Alta + precio + modalidad + baja = 4 cambios', (await changesNow()) === before + 4, `${before} → ${await changesNow()}`);
const gone = await page.goto(`${BASE}/producto/${e2eSlug}/`);
ok('Producto eliminado ya no está en el sitio público', gone?.status() === 404, `${gone?.status()}`);

// Sin tallas ni colores: es opcional
await page.goto(`${BASE}/admin/producto/`, { waitUntil: 'networkidle' });
await page.setInputFiles('#pf-foto', { name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') });
await page.getByText('Foto lista.').waitFor();
await page.fill('#pf-nombre', 'Sin Tallas E2E');
await page.fill('#pf-precio', '45000');
await page.locator('form').getByRole('radio', { name: 'Hombre' }).click();
await page.locator('form').getByRole('radio', { name: 'Zapatos' }).click();
await page.locator('form').getByRole('button', { name: 'Publicar producto' }).click();
await page.waitForURL(/\/admin\/$/);
ok('Producto sin tallas ni colores se publica', await page.getByText('Sin Tallas E2E').first().isVisible());
await page.goto(`${BASE}/catalogo/hombre/?q=sin+tallas`, { waitUntil: 'networkidle' });
await page.locator('ul.grid a').first().click();
await page.waitForLoadState('networkidle');
const noSizeWa = (await page.getByRole('link', { name: /Pedir ahora/ }).first().getAttribute('href')) ?? '';
ok('Producto sin tallas: sin selectores y WhatsApp sin "undefined"', (await page.locator('[role="radiogroup"]').count()) === 0 && decodeURIComponent(noSizeWa).includes('Talla: por confirmar') && !noSizeWa.includes('undefined'), decodeURIComponent(noSizeWa).slice(0, 120));
await page.goto(`${BASE}/admin/`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => ![...document.querySelectorAll('astro-island')].some((i) => i.hasAttribute('ssr')));
await page.locator('li', { hasText: 'Sin Tallas E2E' }).first().getByRole('button', { name: 'Eliminar' }).click();
await page.getByRole('button', { name: 'Sí, eliminar' }).click();
await page.getByText('Sin Tallas E2E').first().waitFor({ state: 'detached' });

// Reporte
await page.goto(`${BASE}/admin/reporte/`, { waitUntil: 'networkidle' });
ok('Reporte muestra clics y el mensaje para el cliente', (await page.getByText('Clics a WhatsApp').first().isVisible()) && (await page.locator('#texto').inputValue()).includes('Cambios en el catálogo'));
await page.goto(`${BASE}/admin/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Salir' }).click();
await page.waitForURL(/\/admin\/ingreso\//);
const afterLogout = await page.request.get(`${BASE}/admin/`, { maxRedirects: 0 });
ok('Salir cierra la sesión (el admin vuelve a responder 404)', afterLogout.status() === 404, `${afterLogout.status()}`);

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
