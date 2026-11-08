import type { Content } from '@/lib/content';
import { SwapIcon } from './icons';

export default function Translation({ t }: { t: Content }) {
  return (
    <section id="translation" aria-labelledby="tr-title" className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-start gap-10 px-4 py-16 sm:px-6 md:gap-12 md:py-20">
        <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3">
          <h2 id="tr-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.trTitle}</h2>
          <p className="m-0 text-[17px] leading-[1.6] text-muted">{t.trSub}</p>
          <p className="mt-2 text-lg font-bold text-brand">{t.trPrice}</p>
        </div>
        <ul className="flex min-w-0 flex-[1_1_360px] flex-col gap-3">
          {t.pairs.map((pair, i) => (
            <li key={i} className="flex items-center gap-3 rounded-[18px] border border-card-line bg-page px-[22px] py-[18px] text-[17px] font-semibold">
              <SwapIcon />
              {pair.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
