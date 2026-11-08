import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { getAuthEmail } from '@/lib/auth-server';

// The browser uploads files straight to Vercel Blob (no 4.5 MB server limit).
// This route only hands out a short-lived upload token, and only to a signed-in admin.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const RULES: Record<string, { types: string[]; maxMB: number }> = {
  avatar: { types: IMAGE_TYPES, maxMB: 15 },
  hero: { types: IMAGE_TYPES, maxMB: 15 },
  gallery: { types: IMAGE_TYPES, maxMB: 15 },
  reviews: { types: IMAGE_TYPES, maxMB: 15 },
  covers: { types: IMAGE_TYPES, maxMB: 15 },
  materials: { types: ['application/pdf'], maxMB: 30 },
};

export async function POST(req: Request) {
  let body: HandleUploadBody;
  try { body = (await req.json()) as HandleUploadBody; }
  catch { return Response.json({ error: 'Invalid request' }, { status: 400 }); }
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await getAuthEmail())) throw new Error('Unauthorized');
        const rule = RULES[pathname.split('/')[0]];
        if (!rule) throw new Error('Unknown folder');
        return { allowedContentTypes: rule.types, maximumSizeInBytes: rule.maxMB * 1024 * 1024, addRandomSuffix: true };
      },
    });
    return Response.json(result);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Upload failed';
    return Response.json({ error: msg }, { status: msg === 'Unauthorized' ? 401 : 400 });
  }
}
