// Fills the database with the texts and gallery from the approved design.
// Never overwrites what Viktoriia already edited (ON CONFLICT DO NOTHING),
// and never adds reviews or booking slots: those start empty.
// Usage: npm run db:seed
import { neon } from '@neondatabase/serverless';
import { existsSync } from 'fs';
import { DEFAULTS, DEFAULT_GALLERY, EDITABLE_KEYS } from '../lib/content.ts';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1); }
const sql = neon(url);

let added = 0;
for (const lang of ['ua', 'en']) {
  for (const key of EDITABLE_KEYS) {
    const value = DEFAULTS[lang][key];
    if (value === undefined) { console.warn('missing default for', key, lang); continue; }
    const r = await sql.query(
      'INSERT INTO site_content (key, lang, value) VALUES ($1, $2, $3::jsonb) ON CONFLICT (key, lang) DO NOTHING RETURNING key',
      [key, lang, JSON.stringify(value)]);
    added += r.length;
  }
}
console.log(`Texts: ${added} new rows (existing ones left untouched).`);

const [{ n }] = await sql.query('SELECT count(*)::int AS n FROM gallery_images');
if (n === 0) {
  for (const [i, g] of DEFAULT_GALLERY.entries()) {
    await sql.query('INSERT INTO gallery_images (url, caption_ua, caption_en, sort_order) VALUES ($1, $2, $3, $4)',
      [g.url, g.caption_ua, g.caption_en, i]);
  }
  console.log(`Gallery: added ${DEFAULT_GALLERY.length} lesson boards.`);
} else {
  console.log(`Gallery: already has ${n} images, left untouched.`);
}
console.log('Reviews and booking slots stay empty (added by Viktoriia in /admin).');
