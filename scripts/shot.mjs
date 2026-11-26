// Uso: node scripts/shot.mjs <ruta> <archivo.png> [ancho] [fullPage=1] [reducedMotion=0]
import { chromium } from 'playwright';
const [, , path = '/', out = 'shot.png', width = '390', full = '1', reduce = '0'] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(width), height: Number(width) < 800 ? 844 : 900 },
  deviceScaleFactor: 1,
  reducedMotion: reduce === '1' ? 'reduce' : 'no-preference',
});
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:4321${path}`, { waitUntil: 'networkidle' });
// recorre la página para disparar animaciones de scroll
await page.evaluate(async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
  window.scrollTo(0, 0); await new Promise((r) => setTimeout(r, 900));
});
await page.screenshot({ path: out, fullPage: full === '1' });
if (errors.length) console.log('ERRORES CONSOLA:\n' + errors.join('\n'));
await browser.close();
