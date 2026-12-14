-- Catálogo. Un producto = una fila; tallas, colores y destacados van como JSON.
CREATE TABLE products (
  slug        TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('calzado','gorras','ropa','accesorios')),
  kind        TEXT NOT NULL,                       -- silueta del placeholder SVG
  brand       TEXT NOT NULL,
  price       INTEGER,                             -- COP; NULL = "A consultar"
  price_from  INTEGER NOT NULL DEFAULT 0,
  mode        TEXT NOT NULL CHECK (mode IN ('disponible','pedido')),
  sizes       TEXT NOT NULL,                       -- JSON string[]
  colors      TEXT NOT NULL,                       -- JSON {name,hex}[]
  description TEXT NOT NULL,
  highlights  TEXT NOT NULL,                       -- JSON string[]
  featured    INTEGER NOT NULL DEFAULT 0,
  image_key   TEXT,                                -- clave del objeto en R2
  added_at    TEXT NOT NULL,
  active      INTEGER NOT NULL DEFAULT 1,          -- 0 = dado de baja (no se borra)
  updated_at  TEXT NOT NULL
);
CREATE INDEX products_active_added ON products (active, added_at DESC);

-- Clics a WhatsApp por producto y día (se acumulan, no crece por clic).
CREATE TABLE clicks (
  slug  TEXT NOT NULL,
  day   TEXT NOT NULL,                             -- YYYY-MM-DD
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
