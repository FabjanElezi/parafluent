import 'server-only';
import { revalidatePath } from 'next/cache';

/** Rebuild both public pages so admin changes go live without a redeploy. */
export function refreshSite() {
  revalidatePath('/');
  revalidatePath('/en');
  revalidatePath('/sitemap.xml');
}
