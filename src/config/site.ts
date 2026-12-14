/**
 * CONFIGURACIÓN GENERAL DEL SITIO
 * ------------------------------------------------------------
 * Este es el ÚNICO archivo que hay que tocar para cambiar el número
 * de WhatsApp, la dirección, el horario o las redes.
 * Lo marcado como "ejemplo" es ficticio y se debe confirmar con el dueño.
 */
export const site = {
  name: 'TwentySeven',
  shortName: 'Twenty27',
  tagline: 'La tienda urbana más chimba del Norte del Valle',
  description:
    'Calzado, gorras, ropa y accesorios urbanos en Roldanillo, Valle del Cauca. Precio y talla a la vista, originales bajo pedido, Gift Cards y envíos a todo el país.',

  /** URL pública futura (ejemplo). Se usa para enlaces canónicos y Open Graph. */
  url: 'https://twentyseven.example',

  /** Es un prototipo: muestra la banda "PROTOTIPO" y pide a buscadores no indexar. */
  isPrototype: true,

  /** Número de WhatsApp de la tienda en formato internacional, sin "+" ni espacios. */
  whatsapp: '573113799559',
  whatsappDisplay: '+57 311 379 9559',

  address: {
    street: 'Calle 9A',
    city: 'Roldanillo',
    region: 'Valle del Cauca',
    country: 'CO',
    /** Lo que se busca en Google Maps (mapa embebido y botón "Cómo llegar"). */
    mapsQuery: 'Calle 9A, Roldanillo, Valle del Cauca, Colombia',
  },

  /** Ciudades a las que se envía (señal de cercanía para Google). */
  areaServed: ['Roldanillo', 'Tuluá', 'Cartago', 'Zarzal', 'Norte del Valle', 'Colombia'],

  hours: [
    { days: 'Lunes a sábado', time: '9:00 a. m. – 8:00 p. m.' },
    { days: 'Domingos y festivos', time: '10:00 a. m. – 2:00 p. m.' },
  ],
  hoursNote: 'Horario de ejemplo — por confirmar',

  social: {
    instagram: { handle: '@_store_twenty27', url: 'https://www.instagram.com/_store_twenty27/' },
    tiktok: { handle: '@twentyseven27r', url: 'https://www.tiktok.com/@twentyseven27r' },
  },

  /** Datos públicos aproximados de redes (nov. 2026) usados en contadores. */
  community: { followers: 1400, topReelViews: 7000 },

  /** Encargos: tiempo de entrega según el tipo (guía del Figma). */
  encargo: {
    aaa: { name: 'Calzado AAA', label: '~3 días hábiles' },
    original: { name: 'Originales', label: '~7 días hábiles' },
    range: '3–7 días hábiles',
  },

  /** Gift Cards (valores en COP) */
  giftCards: {
    values: [60000, 80000, 100000, 150000, 200000],
    featured: [60000, 80000, 100000],
    /** Valores de las pastillas de la sección «Gift Card» del Inicio (la tarjeta negra muestra el elegido). */
    showcase: [50000, 100000, 200000],
    min: 50000,
    max: 1000000,
  },
} as const;

export type Site = typeof site;
