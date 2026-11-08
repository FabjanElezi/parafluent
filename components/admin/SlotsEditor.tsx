'use client';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import type { Slot } from '@/lib/types';
import { dayKey, dayLabel, timeLabel } from '@/lib/format';
import { useA } from './AdminLang';
import { PageTitle, api, btn, card, input, useConfirm } from './ui';

export default function SlotsEditor({ initial, today }: { initial: Slot[]; today: string }) {
  const { s, lang } = useA();
  const { ask, dialog } = useConfirm();
  const [slots, setSlots] = useState(initial);
  const [date, setDate] = useState(today);
  const [times, setTimes] = useState<string[]>(['10:00']);
  const [weeks, setWeeks] = useState(1);
  const [busy, setBusy] = useState(false);

  const sorted = useMemo(() => [...slots].sort((a, b) => a.starts_at.localeCompare(b.starts_at)), [slots]);
  const days = useMemo(() => {
    const m = new Map<string, Slot[]>();
    for (const sl of sorted) { const k = dayKey(sl.starts_at); m.set(k, [...(m.get(k) ?? []), sl]); }
    return [...m.values()];
  }, [sorted]);

  const add = async () => {
    const clean = times.filter(Boolean);
    if (!date || clean.length === 0) { toast.error(s.pickDate); return; }
    setBusy(true);
    const res = await api<{ added: number; slots: Slot[] }>('/api/admin/slots', 'POST', { date, times: clean, weeks }, s.saveFail);
    setBusy(false);
    if (!res) return;
    if (res.added === 0) { toast.error(s.slotExists); return; }
    setSlots((xs) => [...xs, ...res.slots.map((x) => ({ ...x, starts_at: new Date(x.starts_at).toISOString() }))]);
    toast.success(s.slotAdded(res.added));
  };
  const toggle = async (sl: Slot) => {
    const status = sl.status === 'blocked' ? 'available' : 'blocked';
    if (!(await api(`/api/admin/slots/${sl.id}`, 'PATCH', { status }, s.saveFail))) return;
    setSlots((xs) => xs.map((x) => (x.id === sl.id ? { ...x, status } : x)));
    toast.success(s.saved);
  };
  const remove = async (sl: Slot) => {
    if (!(await ask())) return;
    if (!(await api(`/api/admin/slots/${sl.id}`, 'DELETE', undefined, s.saveFail))) return;
    setSlots((xs) => xs.filter((x) => x.id !== sl.id));
    toast.success(s.deleted);
  };

  const chip = { available: 'bg-green-100 text-green-900', blocked: 'bg-gray-200 text-gray-700', booked: 'bg-amber-100 text-amber-900' };
  const name = { available: s.available, blocked: s.blocked, booked: s.booked };

  return (
    <>
      {dialog}
      <PageTitle title={s.slotsTitle} sub={s.slotsSub} />
      <div className={`${card} mb-6 flex flex-col gap-4`}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 font-bold">{s.date}
            <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={input} />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="font-bold">{s.time}</span>
            {times.map((t, i) => (
              <div key={i} className="flex gap-2">
                <input type="time" step={900} value={t} aria-label={`${s.time} ${i + 1}`} onChange={(e) => setTimes((xs) => xs.map((x, j) => (j === i ? e.target.value : x)))} className={input} />
                {times.length > 1 && <button type="button" onClick={() => setTimes((xs) => xs.filter((_, j) => j !== i))} aria-label={s.removeItem} className={btn.small}>✕</button>}
              </div>
            ))}
            <button type="button" onClick={() => setTimes((xs) => [...xs, ''])} className={btn.small}>{s.addItem}</button>
          </div>
          <label className="flex flex-col gap-1.5 font-bold">{s.repeat}
            <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className={input}>
              {[1, 2, 3, 4, 6, 8].map((n) => <option key={n} value={n}>{n === 1 ? s.weeks1 : s.weeksN(n)}</option>)}
            </select>
          </label>
        </div>
        <div><button type="button" onClick={add} disabled={busy} className={btn.primary}>{busy ? s.saving : s.addSlot}</button></div>
      </div>

      {days.length === 0 && <p className={`${card} text-muted`}>{s.noSlots}</p>}
      <div className="flex flex-col gap-4">
        {days.map((d) => (
          <section key={d[0].id} className={card} aria-label={dayLabel(d[0].starts_at, lang)}>
            <h2 className="m-0 mb-3 text-lg font-bold">{dayLabel(d[0].starts_at, lang)}</h2>
            <ul className="flex flex-col gap-2">
              {d.map((sl) => (
                <li key={sl.id} className="flex flex-wrap items-center gap-3 rounded-[14px] bg-page p-3">
                  <span className="min-w-16 text-lg font-bold">{timeLabel(sl.starts_at, lang)}</span>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${chip[sl.status]}`}>{name[sl.status]}</span>
                  <span className="ml-auto flex flex-wrap gap-2">
                    {sl.status !== 'booked' && <button type="button" onClick={() => toggle(sl)} className={btn.small}>{sl.status === 'blocked' ? s.unblock : s.block}</button>}
                    <button type="button" onClick={() => remove(sl)} className={`${btn.small} border-red-200 text-red-700`}>{s.del}</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm text-subtle">{s.pastHidden}</p>
    </>
  );
}
