import './globals.css';
import type { Metadata } from 'next';
import { fontVars } from '@/lib/fonts';

export const metadata: Metadata = { title: '404 – ParaFluent', robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="uk" className={fontVars}>
      <body>
        <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center">
          <p className="m-0 font-display text-6xl font-bold text-navy">404</p>
          <p className="m-0 text-lg text-muted">Сторінку не знайдено · Page not found</p>
          <div className="flex flex-wrap justify-center gap-3">
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="inline-flex min-h-12 items-center rounded-full bg-brand px-6 font-bold text-white no-underline hover:text-white">ParaFluent (UA)</a>
            <a href="/en" className="inline-flex min-h-12 items-center rounded-full border-2 border-input-line bg-white px-6 font-bold text-brand no-underline">ParaFluent (EN)</a>
          </div>
        </main>
      </body>
    </html>
  );
}
