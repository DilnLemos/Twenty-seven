// Capturas de pantalla del prototipo en 390 px y 1440 px → /capturas
// Uso: node scripts/capturas.mjs [baseURL]
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const BASE = process.argv[2] ?? 'http://localhost:4322';
mkdirSync('capturas', { recursive: true });
const browser = await chromium.launch();

async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);
}

const shots = [
  ['inicio', '/'],
  ['catalogo', '/catalogo/'],
  ['catalogo-filtrado', '/catalogo/?categoria=calzado&talla=41&modalidad=disponible&orden=precio-asc'],
  ['catalogo-vacio', '/catalogo/?q=zapatillas%20voladoras'],
  ['ficha', '/producto/tenis-cauca-retro/'],
  ['ficha-bajo-pedido', '/producto/running-pulso-x/'],
  ['encargos', '/encargos/'],
  ['gift-cards', '/gift-cards/'],
  ['como-comprar', '/como-comprar/'],
  ['contacto', '/contacto/'],
  ['admin', '/admin/'],
  ['acerca-del-prototipo', '/acerca-del-prototipo/'],
];

for (const [w, tag, mobile] of [[390, 'movil', true], [1440, 'escritorio', false]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const [name, path] of shots) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await settle(page);
    await page.screenshot({ path: `capturas/${tag}-${name}.png`, fullPage: true });
  }
  // Lista de pedido abierta con productos
  await page.goto(`${BASE}/producto/tenis-ruta-low/`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Talla 41' }).click();
  await page.getByRole('button', { name: 'Agregar a la lista' }).click();
  await page.goto(`${BASE}/producto/gorra-27-neon/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Agregar a la lista' }).click();
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: /Abrir lista de pedido/ }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `capturas/${tag}-lista-de-pedido.png` });
  // Encargo con errores de validación
  await page.goto(`${BASE}/encargos/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Enviar encargo por WhatsApp' }).click();
  await page.waitForTimeout(400);
  await page.locator('form').screenshot({ path: `capturas/${tag}-encargo-validacion.png` });
  // Gift Card en el paso de mensaje con vista previa
  await page.goto(`${BASE}/gift-cards/`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Elegir Gift Card de $80.000' }).click();
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await page.getByRole('radio', { name: /Navidad/ }).click();
  await page.fill('#gc-to', 'Mamá');
  await page.fill('#gc-msg', 'Para que estrene en diciembre');
  await page.waitForTimeout(500);
  await page.locator('#pedir').screenshot({ path: `capturas/${tag}-gift-card-flujo.png` });
  if (mobile) {
    await page.goto(`${BASE}/catalogo/?categoria=calzado`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Filtros/ }).first().click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `capturas/${tag}-filtros-bottom-sheet.png` });
  }
  await ctx.close();
}

// Movimiento reducido
const rctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true });
const rp = await rctx.newPage();
await rp.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await settle(rp);
await rp.screenshot({ path: 'capturas/movil-inicio-movimiento-reducido.png', fullPage: true });
await browser.close();
console.log('Capturas guardadas en /capturas');
