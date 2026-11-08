import { hasDb, query } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Counts the download, then sends the visitor to the PDF. */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const id = Number((await ctx.params).id);
  if (!hasDb() || !Number.isInteger(id) || id <= 0) return new Response('Not found', { status: 404 });
  const rows = await query<{ file_url: string }>(
    'UPDATE materials SET downloads = downloads + 1 WHERE id = $1 AND visible = true RETURNING file_url', [id]);
  if (!rows[0]) return new Response('Not found', { status: 404 });
  const url = rows[0].file_url;
  const target = url.startsWith('http') ? url + (url.includes('?') ? '&' : '?') + 'download=1' : url;
  return Response.redirect(new URL(target, _req.url), 302);
}
