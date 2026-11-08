import 'server-only';
import { neon } from '@neondatabase/serverless';

let _sql: ReturnType<typeof neon> | null = null;

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function getSql() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

export type Row = Record<string, unknown>;

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const sql = getSql();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const result = (await sql.query(text, params as any[])) as any;
  return (result.rows ?? result) as T[];
}
