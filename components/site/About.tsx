import type { Content } from '@/lib/content';

export default function About({ t }: { t: Content }) {
  return (
    <section id="about" aria-labelledby="about-title" className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-4 py-16 sm:px-6 md:py-20">
        <h2 id="about-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.aboutTitle}</h2>
        {t.aboutParas.map((p, i) => (
          <p key={i} className="m-0 max-w-[780px] text-[17px] leading-[1.7] text-muted sm:text-lg">{p}</p>
        ))}
        <ul className="mt-1.5 flex flex-wrap gap-2.5">
          {t.tags.map((tag, i) => (
            <li key={i} className="rounded-full bg-chip px-4 py-2 text-sm font-bold text-chip-ink">{tag}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
