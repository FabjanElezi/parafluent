import { put } from '@vercel/blob';
import { adminHandler, fail } from '@/lib/admin-api';

const ALLOWED = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' } as Record<string, string>;
const MAX_BYTES = 8 * 1024 * 1024;
const FOLDERS = ['avatar', 'hero', 'gallery', 'reviews'];

export async function POST(req: Request) {
  return adminHandler(async () => {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return fail('BLOB_READ_WRITE_TOKEN is not set', 503);
    const form = await req.formData().catch(() => null);
    const file = form?.get('file');
    const folderRaw = String(form?.get('folder') ?? 'gallery');
    const folder = FOLDERS.includes(folderRaw) ? folderRaw : 'gallery';
    if (!(file instanceof File)) return fail('No file');
    const ext = ALLOWED[file.type];
    if (!ext) return fail('Only JPG, PNG, WebP or GIF');
    if (file.size > MAX_BYTES) return fail('File too large (max 8 MB)');
    const blob = await put(`${folder}/${Date.now()}.${ext}`, file, { access: 'public', addRandomSuffix: true, contentType: file.type });
    return Response.json({ url: blob.url });
  });
}
