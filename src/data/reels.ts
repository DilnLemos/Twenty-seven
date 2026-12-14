/**
 * Reels destacados (maqueta). En la V1 cada uno se reemplaza por el reel real
 * incrustado desde Instagram/TikTok. Las vistas son aproximadas y de ejemplo.
 */
export const reels = [
  {
    id: 'jefe',
    title: 'Cuando el jefe llega temprano',
    views: '7,1 mil',
    scenes: ['CUANDO EL JEFE', 'LLEGA TEMPRANO', '¿Y LA VITRINA?', '😳'],
    sticker: 'JAJAJA',
    headline: 'CUANDO EL JEFE',
  },
  {
    id: 'seleccion',
    title: 'Día de partido de la Selección',
    views: '5,4 mil',
    scenes: ['HOY JUEGA', 'LA SELE', 'TODOS DE', 'AMARILLO 💛'],
    sticker: 'VAMOS',
    headline: 'HOY JUEGA',
  },
  {
    id: 'talla',
    title: '"¿Qué talla es usted?" — "La normal"',
    views: '3,2 mil',
    scenes: ['¿QUÉ TALLA', 'ES USTED?', '—LA NORMAL', '🤦'],
    sticker: 'TALLA ?',
    headline: '¿QUÉ TALLA?',
  },
] as const;
