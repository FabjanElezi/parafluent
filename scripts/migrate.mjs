// Creates the database tables. Safe to run many times.
// Usage: npm run db:migrate   (reads DATABASE_URL from .env.local or the environment)
import { neon } from '@neondatabase/serverless';
import { readFileSync, existsSync } from 'fs';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) { console.error('DATABASE_URL is not set'); process.exit(1); }

const sql = neon(url);
const statements = readFileSync('schema.sql', 'utf8')
  .split('\n').filter((l) => !l.trim().startsWith('--')).join('\n')
  .split(';').map((s) => s.trim()).filter(Boolean);

for (const stmt of statements) {
  await sql.query(stmt);
  console.log('OK:', stmt.split('\n')[0].slice(0, 70));
}
console.log(`Done: ${statements.length} statements.`);
