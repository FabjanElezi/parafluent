import Image from 'next/image';
import type { Content } from '@/lib/content';
import { LINKS } from '@/lib/site';
import { SendIcon } from './icons';

export default function Hero({ t, avatar, hero, bookingOn = true }: { t: Content; avatar: string; hero: string; bookingOn?: boolean }) {
  return (
    <div className="relative isolate overflow-hidden">
      <Image src={hero} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[center_35%]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(10,18,40,0.62)_0%,rgba(10,18,40,0.38)_55%,rgba(10,18,40,0.15)_100%)] max-md:bg-[rgba(10,18,40,0.55)]" />
      <section id="top" className="mx-auto flex max-w-[1120px] flex-wrap items-center gap-10 px-4 pb-16 pt-14 sm:px-6 md:gap-14 md:pb-[88px] md:pt-24">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-[22px]">
          <p className="m-0 text-[15px] font-bold uppercase tracking-[0.06em] text-kicker">{t.kicker}</p>
          <h1 className="m-0 font-display text-[clamp(36px,6vw,54px)] font-bold leading-[1.12] text-white">{t.heroTitle}</h1>
          <p className="m-0 max-w-[560px] text-[19px] leading-[1.6] text-hero-sub">{t.heroSub}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <a href={bookingOn ? '#trial' : LINKS.telegram} {...(bookingOn ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-brand px-[26px] text-center text-base font-bold text-white no-underline hover:bg-brand-dark hover:text-white sm:w-auto">
              <SendIcon />
              {t.ctaTrial}
            </a>
            <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-2 border-white px-[26px] text-base font-bold text-white no-underline hover:bg-white/10 hover:text-white sm:w-auto">
              {t.ctaTiktok}
            </a>
          </div>
          <p className="mt-1.5 text-sm text-input-line">{t.proof}</p>
        </div>
        <div className="flex min-w-0 flex-[1_1_340px] justify-center">
          <Image
            src={avatar}
            alt={t.photo}
            width={360}
            height={360}
            priority
            sizes="(max-width: 639px) 230px, 360px"
            className="aspect-square h-auto w-[230px] max-w-full rounded-full border-[6px] border-white object-cover shadow-avatar sm:w-[360px] sm:border-8"
          />
        </div>
      </section>
    </div>
  );
}
