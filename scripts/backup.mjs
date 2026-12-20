// Copia de seguridad de D1 (products, changes, clicks) y de las fotos de KV, en una carpeta local.
// Uso: npm run backup [-- --out <carpeta>] [--local] [--persist-to <dir>]   (sin --local = producción, solo lectura)
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeCf, parseArgs } from './cf-util.mjs';

const args = parseArgs(process.argv.slice(2));
const cf = makeCf(args);
const root = args.out ?? 'backups';
const dir = join(root, new Date().toISOString().slice(0, 10));
const fotos = join(root, 'fotos'); // compartida entre copias: las claves son UUID inmutables
mkdirSync(dir, { recursive: true });
mkdirSync(fotos, { recursive: true });

const resumen = { fecha: new Date().toISOString(), entorno: args.local ? 'local' : 'produccion', tablas: {} };
for (const t of ['products', 'changes', 'clicks']) {
  const rows = cf.sql(`SELECT * FROM ${t}`);
  writeFileSync(join(dir, `${t}.json`), JSON.stringify(rows, null, 1));
  resumen.tablas[t] = rows.length;
}
copyFileSync('migrations/0001_init.sql', join(dir, 'esquema.sql'));

const keys = cf.photoKeys();
let nuevas = 0;
for (const key of keys) {
  const file = join(fotos, key.slice(2));
  if (existsSync(file)) continue;
  writeFileSync(file, cf.getPhoto(key));
  nuevas++;
}
resumen.fotos = { en_kv: keys.length, nuevas };
writeFileSync(join(dir, 'resumen.json'), JSON.stringify(resumen, null, 1));
console.log(`Copia en ${dir}\n${JSON.stringify(resumen, null, 1)}`);
