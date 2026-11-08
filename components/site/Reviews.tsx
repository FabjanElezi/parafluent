import Image from 'next/image';
import type { Content, Lang } from '@/lib/content';
import ReviewButton from './ReviewButton';
import ReviewShot from './ReviewShot';
import type { Review } from '@/lib/types';

export default function Reviews({ t, lang, reviews }: { t: Content; lang: Lang; reviews: Review[] }) {
  if (reviews.length === 0) return null; // hidden until she approves the first review
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mx-auto flex max-w-[1120px] flex-col gap-8 px-4 pb-16 sm:px-6 md:pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="reviews-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.reviewsTitle}</h2>
        <ReviewButton t={t} lang={lang} />
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
        {reviews.map((r) => (
          <li key={r.id}>
            <figure className="m-0 flex h-full flex-col gap-4 rounded-[22px] border border-card-line bg-white p-6 shadow-card">
              {r.image_url && (
                <ReviewShot src={r.image_url} alt={r.name ? `${t.reviewsTitle}: ${r.name}` : t.reviewsTitle} openLabel={t.openImage} closeLabel={t.closeLabel} />
              )}
              {r.text && <blockquote className="m-0 whitespace-pre-line text-base leading-[1.65] text-muted">{r.text}</blockquote>}
              {r.name && (
                <figcaption className="mt-auto flex items-center gap-3 font-bold">
                  {r.photo_url ? (
                    <Image src={r.photo_url} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                  ) : (
                    <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-chip font-display text-lg text-chip-ink">
                      {r.name.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                  {r.name}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
