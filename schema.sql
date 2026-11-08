-- ParaFluent database schema. Safe to run many times (IF NOT EXISTS everywhere).

CREATE TABLE IF NOT EXISTS site_content (
  key        TEXT NOT NULL,
  lang       TEXT NOT NULL CHECK (lang IN ('ua', 'en')),
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (key, lang)
);

CREATE TABLE IF NOT EXISTS site_images (
  key        TEXT PRIMARY KEY,
  url        TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery_images (
  id         SERIAL PRIMARY KEY,
  url        TEXT NOT NULL,
  caption_ua TEXT NOT NULL DEFAULT '',
  caption_en TEXT NOT NULL DEFAULT '',
  sort_order INT  NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reviews (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  text       TEXT NOT NULL,
  photo_url  TEXT,
  lang       TEXT NOT NULL DEFAULT 'both' CHECK (lang IN ('ua', 'en', 'both')),
  approved   BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS slots (
  id         SERIAL PRIMARY KEY,
  starts_at  TIMESTAMPTZ NOT NULL UNIQUE,
  status     TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'blocked', 'booked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookings (
  id             SERIAL PRIMARY KEY,
  name           TEXT NOT NULL,
  email          TEXT NOT NULL,
  contact        TEXT NOT NULL DEFAULT '',
  lang           TEXT NOT NULL DEFAULT 'ua',
  answers        JSONB NOT NULL DEFAULT '{}'::jsonb,
  test_level     TEXT,
  test_score     INT,
  test_skipped   BOOLEAN NOT NULL DEFAULT false,
  slot_id        INT REFERENCES slots(id) ON DELETE SET NULL,
  slot_starts_at TIMESTAMPTZ,
  status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'done', 'cancelled')),
  ip_hash        TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bookings_created_idx ON bookings (created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_ip_idx ON bookings (ip_hash, created_at);
CREATE INDEX IF NOT EXISTS slots_starts_idx ON slots (starts_at);

-- Free materials (PDF checklists, phrasebooks...) that visitors can download
CREATE TABLE IF NOT EXISTS materials (
  id             SERIAL PRIMARY KEY,
  title_ua       TEXT NOT NULL DEFAULT '',
  title_en       TEXT NOT NULL DEFAULT '',
  description_ua TEXT NOT NULL DEFAULT '',
  description_en TEXT NOT NULL DEFAULT '',
  file_url       TEXT NOT NULL,
  file_name      TEXT NOT NULL DEFAULT '',
  file_size      INT  NOT NULL DEFAULT 0,
  cover_url      TEXT,
  lang           TEXT NOT NULL DEFAULT 'both' CHECK (lang IN ('ua', 'en', 'both')),
  visible        BOOLEAN NOT NULL DEFAULT true,
  sort_order     INT NOT NULL DEFAULT 0,
  downloads      INT NOT NULL DEFAULT 0,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Small settings, e.g. which page sections are hidden
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reviews written by visitors on the site (they wait for Viktoriia's approval)
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'admin';
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS ip_hash TEXT;
CREATE INDEX IF NOT EXISTS reviews_ip_idx ON reviews (ip_hash, created_at);

-- Reviews can be a screenshot (e.g. from Instagram/Telegram) instead of / in addition to text
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Star rating 1–5 (optional: screenshots and older reviews may have none)
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS rating SMALLINT;
