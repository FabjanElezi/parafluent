'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Booking } from '@/lib/types';
import { slotLabel } from '@/lib/format';
import { TIMEZONE } from '@/lib/site';
import { useA } from './AdminLang';
import { PageTitle, api, btn, card, useConfirm } from './ui';

type Labels = { questions: Record<string, [string, string]>; options: Record<string, [string[], string[]]> };
const Q = ['who', 'goal', 'level', 'hard', 'fmt'] as const;
type Filter = 'all' | Booking['status'];

export default function BookingsList({ initial, labels }: { initial: Booking[]; labels: Labels }) {
  const { s, lang } = useA();
  const { ask, dialog } = useConfirm();
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Filter>('all');
  const li = lang === 'en' ? 1 : 0;

  const setStatus = async (b: Booking, status: Booking['status']) => {
    const res = await api(`/api/admin/bookings/${b.id}`, 'PATCH', { status }, s.saveFail);
    if (!res) return;
    setItems((xs) => xs.map((x) => (x.id === b.id ? { ...x, status } : x)));
    toast.success(s.saved);
  };
  const remove = async (b: Booking) => {
    if (!(await ask())) return;
    if (!(await api(`/api/admin/bookings/${b.id}`, 'DELETE', undefined, s.saveFail))) return;
    setItems((xs) => xs.filter((x) => x.id !== b.id));
    toast.success(s.deleted);
  };

  const shown = filter === 'all' ? items : items.filter((b) => b.status === filter);
  const count = (f: Filter) => (f === 'all' ? items.length : items.filter((b) => b.status === f).length);
  const filters: [Filter, string][] = [['all', s.all], ['new', s.statusNew], ['done', s.statusDone], ['cancelled', s.statusCancelled]];
  const chip = { new: 'bg-amber-100 text-amber-900', done: 'bg-green-100 text-green-900', cancelled: 'bg-gray-200 text-gray-700' };
  const statusName = { new: s.statusNew, done: s.statusDone, cancelled: s.statusCancelled };
  const created = (iso: string) => new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'uk-UA', { timeZone: TIMEZONE, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

  const answer = (b: Booking, k: (typeof Q)[number]) => {
    const a = b.answers?.[k] as { index?: number; ua?: string; en?: string } | null | undefined;
    if (!a || a.index === undefined) return '—';
    return (lang === 'en' ? a.en : a.ua) || labels.options[k][li][a.index] || '—';
  };

  return (
    <>
      {dialog}
      <PageTitle title={s.bookingsTitle} sub={s.bookingsSub} />
      <div role="group" className="mb-5 flex flex-wrap gap-2">
        {filters.map(([f, label]) => (
          <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
            className={`min-h-11 cursor-pointer rounded-full border-2 px-4 text-[15px] font-bold ${filter === f ? 'border-brand bg-brand text-white' : 'border-input-line bg-white text-brand'}`}>
            {label} ({count(f)})
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className={`${card} text-muted`}>{s.noBookings}</p>}
      <ul className="flex flex-col gap-4">
        {shown.map((b) => (
          <li key={b.id} className={card}>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="m-0 text-xl font-bold">{b.name}</p>
                <p className="m-0 mt-1 text-lg font-bold text-brand">🗓 {b.slot_starts_at ? slotLabel(b.slot_starts_at, lang) : '—'}</p>
              </div>
              <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${chip[b.status]}`}>{statusName[b.status]}</span>
            </div>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-[15px] sm:grid-cols-2">
              <Row k={s.email} v={<a href={`mailto:${b.email}`}>{b.email}</a>} />
              <Row k={s.contact} v={b.contact || '—'} />
              {Q.map((k) => <Row key={k} k={labels.questions[k][li]} v={answer(b, k)} />)}
              <Row k={s.testLevel} v={b.test_skipped ? s.testSkipped : b.test_level ? `${b.test_level} (${b.test_score}/10)` : s.testNone} />
              <Row k={s.siteLang} v={b.lang.toUpperCase()} />
              <Row k={s.created} v={created(b.created_at)} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {b.status !== 'done' && <button type="button" onClick={() => setStatus(b, 'done')} className={btn.primary}>{s.markDone}</button>}
              {b.status !== 'cancelled' && <button type="button" title={s.cancelFrees} onClick={() => setStatus(b, 'cancelled')} className={btn.ghost}>{s.markCancelled}</button>}
              {b.status !== 'new' && <button type="button" onClick={() => setStatus(b, 'new')} className={btn.ghost}>{s.markNew}</button>}
              <button type="button" onClick={() => remove(b)} className={btn.danger}>{s.del}</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <dt className="text-sm font-bold text-subtle">{k}</dt>
      <dd className="m-0 break-words">{v}</dd>
    </div>
  );
}
