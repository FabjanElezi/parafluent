'use client';
import Link from 'next/link';
import { useA } from './AdminLang';
import { PageTitle } from './ui';

const CARDS = ['bookings', 'slots', 'reviews', 'materials', 'texts', 'photos', 'prices', 'sections', 'telegram'] as const;

export default function Home({ newBookings, freeSlots, newReviews, dbOk }: { newBookings: number; freeSlots: number; newReviews: number; dbOk: boolean }) {
  const { s } = useA();
  return (
    <>
      <PageTitle title={s.homeHello} sub={s.homeSub} />
      {!dbOk && <p role="alert" className="mb-6 rounded-[14px] bg-red-50 px-4 py-3 font-semibold text-red-800">Database is not connected (DATABASE_URL).</p>}
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/admin/bookings" className="rounded-[18px] bg-brand px-5 py-4 text-white no-underline hover:text-white">
          <span className="block font-display text-3xl font-bold">{newBookings}</span>{s.newBookings}
        </Link>
        <Link href="/admin/slots" className="rounded-[18px] bg-chip px-5 py-4 text-chip-ink no-underline hover:text-chip-ink">
          <span className="block font-display text-3xl font-bold">{freeSlots}</span>{s.freeSlots}
        </Link>
        {newReviews > 0 && (
          <Link href="/admin/reviews" className="rounded-[18px] bg-amber-100 px-5 py-4 text-amber-900 no-underline hover:text-amber-900">
            <span className="block font-display text-3xl font-bold">{newReviews}</span>{s.newReviews}
          </Link>
        )}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        {CARDS.map((k) => (
          <li key={k}>
            <Link href={`/admin/${k}`} className="flex min-h-[110px] flex-col justify-center gap-1 rounded-[22px] border border-card-line bg-white p-5 text-ink no-underline shadow-card hover:border-brand hover:text-ink">
              <span className="text-xl font-bold text-brand">{s.nav[k]} →</span>
              <span className="text-[15px] text-muted">{s.homeCards[k]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
