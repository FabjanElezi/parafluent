import type { Viewport } from 'next';
import '../globals.css';
import { fontVars } from '@/lib/fonts';
import { SITE_URL } from '@/lib/site';

export const metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: '#1F3A5F', width: 'device-width', initialScale: 1 };

export default function EnRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
