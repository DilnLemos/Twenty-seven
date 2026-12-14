-- Catálogo según el Figma: foto, nombre, precio, modalidad, sección, categoría, tallas y colores.
CREATE TABLE products (
  slug       TEXT PRIMARY KEY,                    -- sale del nombre
  name       TEXT NOT NULL,
  price      INTEGER NOT NULL CHECK (price > 0),  -- COP
  price_from INTEGER NOT NULL DEFAULT 0,          -- 1 = "Desde $X" (solo bajo pedido)
  mode       TEXT NOT NULL CHECK (mode IN ('disponible','pedido')),
  section    TEXT NOT NULL CHECK (section IN ('hombre','mujer','ninos')),
  category   TEXT NOT NULL CHECK (category IN ('zapatos','ropa','gorras')),
  sizes      TEXT NOT NULL,                       -- JSON string[] (tallas que se pueden pedir)
  colors     TEXT NOT NULL,                       -- JSON string[] (ids de la paleta)
  image      TEXT NOT NULL,                       -- ruta pública de la foto
  added_at   TEXT NOT NULL,
  active     INTEGER NOT NULL DEFAULT 1,          -- 0 = dado de baja (no se borra)
  updated_at TEXT NOT NULL
);
CREATE INDEX products_section_added ON products (active, section, category, added_at DESC);

-- Clics a WhatsApp por producto y día (se acumulan, no crece por clic).
CREATE TABLE clicks (
  slug  TEXT NOT NULL,
  day   TEXT NOT NULL,                            -- YYYY-MM-DD
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (slug, day)
);

-- Registro de cambios: es lo que se cobra en el plan C ($1.600 c/u, $1.800 sobre 50 al mes).
CREATE TABLE changes (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  at     TEXT NOT NULL,
  slug   TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('alta','edicion','precio','baja')),
  note   TEXT
);
CREATE INDEX changes_at ON changes (at);

-- Intentos fallidos de ingreso al admin (bloqueo temporal por IP).
CREATE TABLE login_fails (
  ip TEXT NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX login_fails_ip_at ON login_fails (ip, at);
