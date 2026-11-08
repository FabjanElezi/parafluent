import Image from 'next/image';
import type { Content, Lang } from '@/lib/content';
import type { Material } from '@/lib/types';

function sizeLabel(bytes: number) {
  if (!bytes) return 'PDF';
  return `PDF · ${(bytes / 1024 / 1024).toFixed(1).replace('.0', '')} MB`;
}

export default function Materials({ t, lang, items }: { t: Content; lang: Lang; items: Material[] }) {
  if (items.length === 0) return null; // hidden until she adds the first one
  const pick = (ua: string, en: string) => (lang === 'en' ? en || ua : ua || en);
  return (
    <section id="materials" aria-labelledby="materials-title" className="mx-auto flex max-w-[1120px] flex-col gap-[18px] px-4 pb-16 sm:px-6 md:pb-20">
      <h2 id="materials-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.materialsTitle}</h2>
      <p className="m-0 max-w-[720px] text-[17px] leading-[1.6] text-muted">{t.materialsSub}</p>
      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
        {items.map((m) => {
          const title = pick(m.title_ua, m.title_en);
          return (
            <li key={m.id} className="flex flex-col overflow-hidden rounded-[22px] border border-card-line bg-white shadow-card">
              {m.cover_url ? (
                <Image src={m.cover_url} alt="" width={600} height={600} sizes="(max-width: 640px) 92vw, 360px"
                  className="aspect-square h-auto w-full border-b border-card-line object-cover" />
              ) : (
                <div aria-hidden="true" className="flex aspect-square items-center justify-center border-b border-card-line bg-chip font-display text-5xl font-bold text-chip-ink">PDF</div>
              )}
              <div className="flex flex-1 flex-col gap-2.5 p-5">
                <h3 className="m-0 text-xl font-bold leading-snug">{title}</h3>
                {pick(m.description_ua, m.description_en) && (
                  <p className="m-0 whitespace-pre-line text-[15px] leading-[1.55] text-muted">{pick(m.description_ua, m.description_en)}</p>
                )}
                <div className="mt-auto flex flex-col gap-1.5 pt-2">
                  <a href={`/api/materials/${m.id}/download`} target="_blank" rel="noopener"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-5 text-[15px] font-bold text-white no-underline hover:bg-brand-dark hover:text-white">
                    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>
                    {t.materialsBtn}
                    <span className="sr-only">: {title}</span>
                  </a>
                  <span className="text-center text-xs font-semibold text-subtle">{sizeLabel(m.file_size)}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
