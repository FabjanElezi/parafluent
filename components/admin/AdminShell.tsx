'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useA, LangToggle } from './AdminLang';

const NAV = ['home', 'bookings', 'slots', 'reviews', 'materials', 'texts', 'photos', 'prices', 'sections', 'telegram'] as const;
const HREF: Record<(typeof NAV)[number], string> = {
  home: '/admin', bookings: '/admin/bookings', slots: '/admin/slots', reviews: '/admin/reviews',
  materials: '/admin/materials', texts: '/admin/texts', photos: '/admin/photos', prices: '/admin/prices', sections: '/admin/sections', telegram: '/admin/telegram',
};

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { s } = useA();
  const path = usePathname();
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="font-display text-[22px] font-bold text-ink no-underline hover:text-ink">
            Para<span className="text-brand">Fluent</span> <span className="text-sm font-sans text-subtle">admin</span>
          </Link>
          <div className="flex items-center gap-2">
            <LangToggle />
            <a href="/" target="_blank" rel="noopener" className="hidden min-h-10 items-center rounded-full px-3 text-sm font-bold no-underline sm:inline-flex">{s.viewSite} ↗</a>
            <button type="button" onClick={logout} className="min-h-10 cursor-pointer rounded-full border-2 border-input-line bg-white px-4 text-sm font-bold text-brand">{s.logout}</button>
          </div>
        </div>
        <nav aria-label="Admin" className="no-scrollbar mx-auto max-w-[1100px] overflow-x-auto px-4 pb-3">
          <ul className="flex gap-2 whitespace-nowrap">
            {NAV.map((k) => {
              const active = k === 'home' ? path === '/admin' : path.startsWith(HREF[k]);
              return (
                <li key={k}>
                  <Link href={HREF[k]} aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-bold no-underline ${active ? 'bg-brand text-white hover:text-white' : 'bg-chip text-chip-ink hover:text-chip-ink'}`}>
                    {s.nav[k]}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-[1100px] px-4 pb-24 pt-6 sm:pt-8">{children}</main>
    </div>
  );
}
