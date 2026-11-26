/** PRNG determinista (mulberry32): mismo resultado en servidor y navegador. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Borde de papel rasgado: polígono que cubre de `y` hacia abajo (o arriba)
 * con un borde irregular. Devuelve un `d` de SVG.
 */
export function tornPath(opts: {
  width: number;
  height: number;
  y: number;
  amp?: number;
  step?: number;
  seed?: number;
  side?: 'bottom' | 'top';
}): string {
  const { width, height, y, amp = 10, step = 14, seed = 27, side = 'bottom' } = opts;
  const rnd = seeded(seed);
  const pts: string[] = [];
  for (let x = 0; x <= width + step; x += step) {
    const jitter = (rnd() - 0.5) * amp * 2 + (rnd() > 0.85 ? (rnd() - 0.5) * amp * 2.4 : 0);
    const px = Math.min(width, x + (rnd() - 0.5) * step * 0.6);
    pts.push(`${px.toFixed(1)},${(y + jitter).toFixed(1)}`);
  }
  const edge = pts.join(' L');
  return side === 'bottom'
    ? `M0,${height} L0,${y} L${edge} L${width},${height} Z`
    : `M0,0 L0,${y} L${edge} L${width},0 Z`;
}
