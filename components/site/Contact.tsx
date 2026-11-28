import type { Content } from '@/lib/content';
import { LINKS } from '@/lib/site';
import { SendIcon } from './icons';
import ReviewButton from './ReviewButton';

export function Contact({ t, lang }: { t: Content; lang: 'ua' | 'en' }) {
  const btn = 'inline-flex min-h-[52px] items-center rounded-full px-7 text-base font-bold no-underline';
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-navy text-white">
      <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-[18px] px-4 py-16 text-center sm:px-6 md:py-20">
        <h2 id="contact-title" className="m-0 font-display text-[32px] font-bold sm:text-[38px]">{t.contactTitle}</h2>
        <p className="m-0 max-w-[560px] text-lg leading-[1.6] text-contact-sub">{t.contactSub}</p>
        <div className="mt-2.5 flex flex-wrap justify-center gap-3">
          <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer" className={`${btn} bg-white text-navy hover:bg-chip hover:text-navy`}>Telegram @para_fluent</a>
          <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" className={`${btn} border-2 border-white text-white hover:bg-white/10 hover:text-white`}>Instagram @parafluent_</a>
          <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer" className={`${btn} border-2 border-white text-white hover:bg-white/10 hover:text-white`}>TikTok @parafluent_</a>
          {t.contactEmail.trim() && (
            <a href={`mailto:${t.contactEmail.trim()}`} className={`${btn} border-2 border-white text-white hover:bg-white/10 hover:text-white`}>Email {t.contactEmail.trim()}</a>
          )}
        </div>
        <div className="mt-6 flex flex-col items-center gap-3 border-t border-white/15 pt-6">
          <p className="m-0 text-base text-contact-sub">{t.reviewAsk}</p>
          <ReviewButton t={t} lang={lang} tone="dark" />
        </div>
      </div>
    </section>
  );
}

export function Footer({ t, lang = 'ua' }: { t: Content; lang?: 'ua' | 'en' }) {
  return (
    <footer className="bg-navy-deep text-sm text-footer-ink">
      {/* extra bottom padding on phones so the floating Telegram button never covers the footer */}
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-3 px-4 pb-24 pt-[22px] sm:px-6 sm:pb-[22px] sm:pr-60">
        <span>© {new Date().getFullYear()} ParaFluent · {t.footerName}</span>
        <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span>{t.footerTag}</span>
          <a href="https://fabjanelezi.dev" target="_blank" rel="noopener" className="text-footer-ink no-underline hover:text-white hover:underline">
            {lang === 'en' ? 'Website by Fabjan Elezi' : 'Сайт створив Fabjan Elezi'}
          </a>
          {/* Small login link for Viktoriia's admin panel */}
          <a href="/admin" rel="nofollow" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/60 px-4 text-sm font-bold text-white no-underline hover:bg-white hover:text-navy-deep">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
            {lang === 'en' ? 'Admin' : 'Вхід'}
          </a>
        </span>
      </div>
    </footer>
  );
}

export function TelegramFab({ t }: { t: Content }) {
  return (
    <a
      href={LINKS.telegram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.fabLabel}
      className="fixed bottom-4 right-4 z-50 inline-flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-brand text-[15px] font-bold text-white no-underline shadow-fab hover:bg-brand-dark hover:text-white sm:bottom-5 sm:right-5 sm:w-auto sm:px-[22px]"
    >
      <SendIcon size={22} />
      <span aria-hidden="true" className="hidden sm:inline">{t.fabText}</span>
    </a>
  );
}
