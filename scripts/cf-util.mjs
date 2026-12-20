// Ayudas compartidas por backup.mjs y restore.mjs: llamar a `cf` sin shell y leer su salida.
import { spawnSync } from 'node:child_process';

const LOCAL_D1_ID = '00000000000000000000000000000027'; // cloudflare.config.ts
const LOCAL_KV_ID = 'PHOTOS-twentyseven'; // nombre del binding + worker: así la CLI direcciona la KV simulada

export function parseArgs(argv) {
  const i = argv.indexOf('--persist-to');
  const persist = i >= 0 ? argv[i + 1] : undefined;
  const flag = (n) => {
    const j = argv.indexOf(n);
    return j >= 0 ? argv[j + 1] : undefined;
  };
  const skip = new Set(['--persist-to', '--out'].flatMap((n) => (argv.includes(n) ? [argv.indexOf(n) + 1] : [])));
  const rest = argv.filter((a, k) => !a.startsWith('--') && !skip.has(k));
  return { local: argv.includes('--local'), persist, out: flag('--out'), rest };
}

export function makeCf({ local, persist }) {
  const extra = [...(local ? ['--local'] : []), ...(persist ? ['--persist-to', persist] : [])];
  /** Ejecuta `cf`; devuelve stdout (Buffer) y stderr (donde la CLI pone `result_info`). Un fallo aborta con su mensaje. */
  const run = (args) => {
    const r = spawnSync('npx', ['cf', ...args, ...extra], { maxBuffer: 1 << 28 });
    if (r.status !== 0) {
      process.stderr.write(r.stderr);
      throw new Error(`Falló: cf ${args.slice(0, 3).join(' ')} (¿sesión iniciada? prueba \`npx cf login\`)`);
    }
    return { out: r.stdout, err: r.stderr.toString('utf8') };
  };
  const raw = (args) => run(args).out;
  const json = (args) => {
    const { out, err } = run(args);
    const m = err.match(/^result_info: (.*)$/m);
    return { data: JSON.parse(out.toString('utf8')), info: m ? JSON.parse(m[1]) : {} };
  };

  const d1Id = local ? LOCAL_D1_ID : json(['d1', 'list']).data.find((d) => d.name === 'twentyseven')?.uuid;
  const kvId = local ? LOCAL_KV_ID : json(['kv', 'namespaces', 'list']).data.find((n) => n.title === 'twentyseven-photos')?.id;
  if (!d1Id || !kvId) throw new Error('No encuentro la base `twentyseven` o la KV `twentyseven-photos` en esta cuenta.');

  // `d1 query` no existe en --local; `d1 raw` sí. Devuelve filas como objetos.
  const sql = (s) => {
    const { columns, rows } = json(['d1', 'raw', d1Id, '--sql', s]).data[0].results;
    return rows.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i]])));
  };
  // Los params de la API solo admiten texto; SQLite los convierte al tipo de la columna.
  const batch = (stmts) => raw(['d1', 'raw', d1Id, '--batch', JSON.stringify(stmts)]);

  const photoKeys = () => {
    const keys = [];
    let cursor;
    do {
      const { data, info } = json(['kv', 'keys', 'list', '--namespace-id', kvId, '--prefix', 'p/', ...(cursor ? ['--cursor', cursor] : [])]);
      keys.push(...data.map((k) => k.name));
      cursor = info.cursor;
    } while (cursor);
    return keys;
  };
  const getPhoto = (key) => raw(['kv', 'keys', 'get', key, '--namespace-id', kvId]);
  const putPhoto = (key, file) => raw(['kv', 'keys', 'put', key, '--namespace-id', kvId, '--file', file]);

  return { sql, batch, photoKeys, getPhoto, putPhoto };
}
