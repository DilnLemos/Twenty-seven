// Genera public/og.png (1200x630) para Open Graph. Uso: node scripts/og.mjs
import { chromium } from 'playwright';
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Kaushan+Script&family=Archivo:wght@600&display=block" rel="stylesheet">
<style>
body{margin:0;width:1200px;height:630px;background:#0a0a0a;color:#f2f2ec;font-family:Archivo;overflow:hidden;position:relative}
.glow{position:absolute;right:-160px;top:-160px;width:700px;height:700px;border-radius:50%;background:#f0fa32;opacity:.12;filter:blur(120px)}
.dots{position:absolute;left:70px;top:60px;width:70px;height:110px;background-image:radial-gradient(#f0fa32 2px,transparent 2.4px);background-size:14px 14px;opacity:.6}
.logo{position:absolute;left:70px;top:130px;font:96px 'Kaushan Script';color:#f2f2ec;-webkit-text-stroke:0;paint-order:stroke;text-shadow:0 0 0 #000}
.logo span{-webkit-text-stroke:10px #f0fa32;position:absolute;left:0;top:0;z-index:-1}
h1{position:absolute;left:70px;top:265px;margin:0;font:400 70px/0.95 Anton;text-transform:uppercase;max-width:760px}
h1 b{font-weight:400;color:#f0fa32;text-shadow:0 0 20px rgba(240,250,50,.6)}
.n{position:absolute;right:70px;top:120px;font:400 360px/1 Anton;color:transparent;-webkit-text-stroke:6px #f0fa32;filter:drop-shadow(0 0 14px rgba(240,250,50,.8)) drop-shadow(0 0 40px rgba(240,250,50,.4))}
.band{position:absolute;left:-20px;right:-20px;bottom:40px;background:#f0fa32;color:#0a0a0a;font:400 34px Anton;padding:14px 40px;transform:rotate(-1.5deg);white-space:nowrap}
</style></head><body><div class="glow"></div><div class="dots"></div>
<div class="logo"><span>TwentySeven</span>TwentySeven</div>
<h1>La tienda urbana más <b>chimba</b> del Norte del Valle</h1>
<div class="n">27</div>
<div class="band">ENVÍOS A TODO EL PAÍS • CONTRA ENTREGA • GIFT CARDS • ORIGINALES BAJO PEDIDO •</div>
</body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/og.png' });
await b.close();
console.log('public/og.png listo');
