import type { Metadata, Viewport } from 'next';
import '../globals.css';
import { fontVars } from '@/lib/fonts';
import { AdminLangProvider } from '@/components/admin/AdminLang';

export const metadata: Metadata = { title: 'ParaFluent – admin', robots: { index: false, follow: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1F3A5F' };

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={fontVars}>
      <body>
        <AdminLangProvider>{children}</AdminLangProvider>
      </body>
    </html>
  );
}
