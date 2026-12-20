// Restaura una copia de backup.mjs en una base VACÍA (desastre). Para errores recientes usa Time Travel.
// Uso: npm run restore -- <backups/AAAA-MM-DD> [--local] [--persist-to <dir>]
// La base destino debe tener ya el esquema (npx cf d1 migrations apply <id> [--local]) y products vacía.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { makeCf, parseArgs } from './cf-util.mjs';

const args = parseArgs(process.argv.slice(2));
const dir = args.rest[0];
if (!dir || !existsSync(join(dir, 'products.json'))) {
  console.error('Uso: npm run restore -- <backups/AAAA-MM-DD> [--local]');
  process.exit(1);
}
const cf = makeCf(args);

let n;
try {
  n = cf.sql('SELECT count(*) AS n FROM products')[0].n;
} catch {
  console.error('La base no tiene el esquema. Aplícalo primero: npx cf d1 migrations apply <id> [--local]');
  process.exit(1);
}
if (n > 0) {
  console.error(`Me niego: products ya tiene ${n} filas. Restaurar solo es para una base vacía (para lo reciente usa Time Travel).`);
  process.exit(1);
}

const resumen = {};
for (const t of ['products', 'changes', 'clicks']) {
  const rows = JSON.parse(readFileSync(join(dir, `${t}.json`), 'utf8'));
  for (let i = 0; i < rows.length; i += 40) {
    const stmts = rows.slice(i, i + 40).map((r) => {
      const cols = Object.keys(r);
      if (!cols.every((c) => /^[a-z_]+$/.test(c))) throw new Error(`Columna inválida en ${t}.json`);
      // null va como literal NULL: los params de la API solo admiten texto.
      const marks = cols.map((c) => (r[c] === null ? 'NULL' : '?'));
      return { sql: `INSERT INTO ${t} (${cols.join(',')}) VALUES (${marks.join(',')})`, params: cols.filter((c) => r[c] !== null).map((c) => String(r[c])) };
    });
    cf.batch(stmts);
  }
  resumen[t] = rows.length;
}

// Fotos que usan los productos (/fotos/p/<uuid>.<ext> → clave p/<uuid>.<ext>) y faltan en KV.
const fotos = join(dirname(dir), 'fotos');
const enKv = new Set(cf.photoKeys());
let subidas = 0;
const faltan = [];
for (const p of JSON.parse(readFileSync(join(dir, 'products.json'), 'utf8'))) {
  const key = p.image.replace(/^\/fotos\//, '');
  if (!key.startsWith('p/') || enKv.has(key)) continue;
  const file = join(fotos, key.slice(2));
  if (!existsSync(file)) {
    faltan.push(key);
    continue;
  }
  cf.putPhoto(key, file);
  enKv.add(key);
  subidas++;
}
console.log(JSON.stringify({ restaurado: resumen, fotos_subidas: subidas, fotos_sin_archivo: faltan }, null, 1));
