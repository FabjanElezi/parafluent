import type { Content } from '@/lib/content';

export default function Steps({ t }: { t: Content }) {
  return (
    <section aria-labelledby="steps-title" className="mx-auto flex max-w-[1120px] flex-col gap-8 px-4 py-16 sm:px-6 md:py-20">
      <h2 id="steps-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.stepsTitle}</h2>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
        {t.steps.map((step, i) => (
          <li key={i} className="flex flex-col gap-3">
            <span aria-hidden="true" className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{step.n}</span>
            <h3 className="m-0 text-[19px] font-bold">{step.title}</h3>
            <p className="m-0 text-base leading-[1.6] text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
