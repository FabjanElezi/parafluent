import Image from 'next/image';
import type { Content, Lang } from '@/lib/content';

export default function Header({ t, lang, avatar, hidden = [] }: { t: Content; lang: Lang; avatar: string; hidden?: string[] }) {
  const links = [
    { href: '#about', label: t.navAbout },
    { href: '#lessons', label: t.navLessons },
    { href: '#translation', label: t.navTranslation },
    { href: '#contact', label: t.navContact },
  ].filter((l) => !hidden.includes(l.href === '#lessons' ? 'lessons' : l.href.slice(1)));
  const pill = 'inline-flex min-h-9 min-w-11 items-center justify-center rounded-full px-2 text-sm font-bold no-underline';
  const on = `${pill} bg-brand text-white hover:text-white`;
  const off = `${pill} text-brand hover:bg-chip`;
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6 sm:py-4">
        <a href="#top" className="flex items-center gap-3 font-display text-[22px] font-bold text-ink no-underline hover:text-ink sm:text-[26px]">
          <Image src={avatar} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" priority />
          <span>Para<span className="text-brand">Fluent</span></span>
        </a>

        {/* Language switch + admin login: always visible, also on phones */}
        <div className="order-2 ml-auto flex flex-none items-center gap-2 md:order-3 md:ml-0">
        <div role="group" aria-label={t.langLabel} className="flex flex-none gap-0.5 rounded-full border border-input-line p-[3px]">
          {/* Plain <a>: a full page load is needed so the proxy can store the language cookie */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/?lang=ua" hrefLang="uk" lang="uk" aria-current={lang === 'ua' ? 'page' : undefined} className={lang === 'ua' ? on : off}>UA</a>
          <a href="/en" hrefLang="en" lang="en" aria-current={lang === 'en' ? 'page' : undefined} className={lang === 'en' ? on : off}>EN</a>
        </div>
        <a href="/admin" rel="nofollow" title={lang === 'en' ? 'Admin' : 'Вхід'} aria-label={lang === 'en' ? 'Admin login' : 'Вхід в адмін-панель'}
          className="flex h-[42px] w-[42px] flex-none items-center justify-center rounded-full border border-input-line text-brand no-underline hover:bg-chip">
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        </a>
        </div>

        <nav aria-label="Main" className="no-scrollbar order-3 -mx-4 basis-[calc(100%+2rem)] overflow-x-auto px-4 md:order-2 md:mx-0 md:ml-auto md:basis-auto md:px-0">
          <ul className="flex items-center gap-6 whitespace-nowrap text-[15px] font-semibold">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-11 items-center text-ink no-underline hover:text-brand">{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
