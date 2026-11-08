'use client';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import type { Slot } from '@/lib/types';
import { dayKey, dayLabel, timeLabel } from '@/lib/format';
import { useA } from './AdminLang';
import { PageTitle, api, btn, card, input, useConfirm } from './ui';

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const WEEKS = [1, 2, 3, 4, 6, 8, 12];
const STEPS = [20, 30, 45, 60];

/** Labels for a YYYY-MM-DD date (no time zone games: it's a calendar date). */
function dateLabel(iso: string, lang: 'ua' | 'en') {
  const d = new Date(iso + 'T12:00:00Z');
  const s = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'uk-UA', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function addDays(iso: string, n: number) {
  const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
}

export default function SlotsEditor({ initial, today }: { initial: Slot[]; today: string }) {
  const { s, lang } = useA();
  const { ask, dialog } = useConfirm();
  const [slots, setSlots] = useState(initial);
  const [date, setDate] = useState(() => addDays(today, 1)); // tomorrow: today's hours may already be over
  const [mode, setMode] = useState<'range' | 'list'>('range');
  const [from, setFrom] = useState('10:00');
  const [to, setTo] = useState('14:00');
  const [step, setStep] = useState(30);
  const [times, setTimes] = useState<string[]>(['10:00']);
  const [weeks, setWeeks] = useState(1);
  const [busy, setBusy] = useState(false);

  // The exact start times that will be created
  const planned = useMemo(() => {
    if (mode === 'list') return [...new Set(times.filter(Boolean))].sort();
    if (!from || !to || toMin(to) <= toMin(from)) return [];
    const out: string[] = [];
    for (let m = toMin(from); m < toMin(to); m += step) out.push(toTime(m));
    return out;
  }, [mode, from, to, step, times]);
  const plannedDays = useMemo(() => (date ? Array.from({ length: weeks }, (_, i) => addDays(date, 7 * i)) : []), [date, weeks]);
  const total = planned.length * plannedDays.length;

  const sorted = useMemo(() => [...slots].sort((a, b) => a.starts_at.localeCompare(b.starts_at)), [slots]);
  const days = useMemo(() => {
    const m = new Map<string, Slot[]>();
    for (const sl of sorted) { const k = dayKey(sl.starts_at); m.set(k, [...(m.get(k) ?? []), sl]); }
    return [...m.values()];
  }, [sorted]);

  const add = async () => {
    if (mode === 'list' && times.some((t) => !t)) { toast.error(s.emptyTime); return; }
    if (!date || planned.length === 0) { toast.error(mode === 'range' ? s.nothingToAdd : s.pickDate); return; }
    setBusy(true);
    const res = await api<{ added: number; existing: number; past: number; slots: Slot[] }>('/api/admin/slots', 'POST', { date, times: planned, weeks }, s.saveFail);
    setBusy(false);
    if (!res) return;
    setSlots((xs) => [...xs, ...res.slots.map((x) => ({ ...x, starts_at: new Date(x.starts_at).toISOString() }))]);
    const parts = [s.resAdded(res.added), res.existing ? s.resExisting(res.existing) : '', res.past ? s.resPast(res.past) : ''].filter(Boolean).join(' · ');
    if (res.added > 0) toast.success(parts, { duration: 5000 }); else toast.error(parts, { duration: 6000 });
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
  const removeDay = async (d: Slot[]) => {
    const free = d.filter((x) => x.status !== 'booked');
    if (free.length === 0 || !(await ask(s.confirmDelDay(free.length)))) return;
    for (const sl of free) await api(`/api/admin/slots/${sl.id}`, 'DELETE', undefined, s.saveFail);
    setSlots((xs) => xs.filter((x) => !free.some((f) => f.id === x.id)));
    toast.success(s.deleted);
  };

  const chip = { available: 'bg-green-100 text-green-900', blocked: 'bg-gray-200 text-gray-700', booked: 'bg-amber-100 text-amber-900' };
  const name = { available: s.available, blocked: s.blocked, booked: s.booked };
  const tab = (on: boolean) => `min-h-11 flex-1 cursor-pointer rounded-full border-2 px-4 text-[15px] font-bold sm:flex-none ${on ? 'border-brand bg-brand text-white' : 'border-input-line bg-white text-brand'}`;

  return (
    <>
      {dialog}
      <PageTitle title={s.slotsTitle} sub={s.slotsSub} />

      <details className={`${card} mb-4`} open={slots.length === 0}>
        <summary className="cursor-pointer text-lg font-bold">💡 {s.slotHowTitle}</summary>
        <ol className="mb-0 mt-3 flex flex-col gap-1.5 pl-5 text-[15px] leading-[1.55] text-muted">
          {s.slotHow.map((line, i) => <li key={i}>{line}</li>)}
        </ol>
      </details>

      <div className={`${card} mb-6 flex flex-col gap-5`}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 font-bold">{s.date}
            <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={input} />
            {date && <span className="text-sm font-semibold text-brand">{dateLabel(date, lang)}</span>}
          </label>
          <label className="flex flex-col gap-1.5 font-bold">{s.repeat}
            <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))} className={input}>
              {WEEKS.map((n) => <option key={n} value={n}>{n === 1 ? s.weeks1 : s.weeksN(n)}</option>)}
            </select>
          </label>
        </div>

        <div role="group" aria-label={s.time} className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={mode === 'range'} onClick={() => setMode('range')} className={tab(mode === 'range')}>{s.modeRange}</button>
          <button type="button" aria-pressed={mode === 'list'} onClick={() => setMode('list')} className={tab(mode === 'list')}>{s.modeList}</button>
        </div>

        {mode === 'range' ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 font-bold">{s.from}
              <input type="time" step={300} value={from} onChange={(e) => setFrom(e.target.value)} className={input} />
            </label>
            <label className="flex flex-col gap-1.5 font-bold">{s.to}
              <input type="time" step={300} value={to} onChange={(e) => setTo(e.target.value)} className={input} />
            </label>
            <label className="col-span-2 flex flex-col gap-1.5 font-bold sm:col-span-1">{s.every}
              <select value={step} onChange={(e) => setStep(Number(e.target.value))} className={input}>
                {STEPS.map((n) => <option key={n} value={n}>{s.minutes(n)}</option>)}
              </select>
            </label>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {times.map((t, i) => (
              <div key={i} className="flex gap-2">
                <input type="time" step={300} value={t} aria-label={`${s.time} ${i + 1}`} onChange={(e) => setTimes((xs) => xs.map((x, j) => (j === i ? e.target.value : x)))} className={input} />
                {times.length > 1 && <button type="button" onClick={() => setTimes((xs) => xs.filter((_, j) => j !== i))} aria-label={s.removeItem} className={btn.small}>✕</button>}
              </div>
            ))}
            <button type="button" onClick={() => setTimes((xs) => [...xs, toTime(Math.min(toMin(xs[xs.length - 1] || '09:00') + 60, 23 * 60))])} className={`${btn.small} self-start`}>{s.addItem}</button>
          </div>
        )}

        {/* Preview of exactly what will be created */}
        <div className="rounded-[14px] bg-chip px-4 py-3 text-chip-ink" aria-live="polite">
          {total > 0 ? (
            <>
              <p className="m-0 font-bold">{s.willAdd(total)}</p>
              <p className="m-0 mt-1 text-sm">{plannedDays.map((d) => dateLabel(d, lang)).join(' · ')}</p>
              <p className="m-0 mt-1 text-sm font-semibold">{planned.join(', ')}</p>
            </>
          ) : (
            <p className="m-0 font-semibold">{mode === 'range' ? s.nothingToAdd : s.pickDate}</p>
          )}
        </div>
        <div><button type="button" onClick={add} disabled={busy || total === 0} className={btn.primary}>{busy ? s.saving : s.addSlot}</button></div>
      </div>

      {days.length === 0 && <p className={`${card} text-muted`}>{s.noSlots}</p>}
      <div className="flex flex-col gap-4">
        {days.map((d) => (
          <section key={d[0].id} className={card} aria-label={dayLabel(d[0].starts_at, lang)}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="m-0 text-lg font-bold">{dayLabel(d[0].starts_at, lang)}</h2>
              {d.some((x) => x.status !== 'booked') && d.length > 1 && (
                <button type="button" onClick={() => removeDay(d)} className={`${btn.small} border-red-200 text-red-700`}>{s.delDay}</button>
              )}
            </div>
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
