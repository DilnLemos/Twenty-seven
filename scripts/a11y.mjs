// Auditoría de accesibilidad (axe-core, WCAG 2.1 AA). Uso: node scripts/a11y.mjs [baseURL]
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
const BASE = process.argv[2] ?? 'http://localhost:4322';
const pages = ['/', '/catalogo/', '/producto/tenis-cauca-retro/', '/encargos/', '/gift-cards/', '/como-comprar/', '/contacto/', '/admin/', '/acerca-del-prototipo/'];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const page = await ctx.newPage();
let total = 0;
for (const p of pages) {
  await page.goto(BASE + p, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await page.waitForTimeout(600);
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  total += r.violations.length;
  console.log(`${r.violations.length ? '✘' : '✔'} ${p} — ${r.violations.length} problemas`);
  for (const v of r.violations) console.log(`   [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length}) → ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
}
await browser.close();
process.exit(total ? 1 : 0);
