'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useA } from './AdminLang';
import { PageTitle, api, card } from './ui';

export default function SectionsEditor({ ids, initialHidden }: { ids: string[]; initialHidden: string[] }) {
  const { s } = useA();
  const [hidden, setHidden] = useState<string[]>(initialHidden);
  const [busy, setBusy] = useState<string | null>(null);

  const toggle = async (id: string) => {
    const next = hidden.includes(id) ? hidden.filter((x) => x !== id) : [...hidden, id];
    setBusy(id);
    const res = await api('/api/admin/sections', 'PUT', { hidden: next }, s.saveFail);
    setBusy(null);
    if (!res) return;
    setHidden(next);
    toast.success(s.saved);
  };

  return (
    <>
      <PageTitle title={s.sectionsTitle} sub={s.sectionsSub} />
      <ul className={`${card} flex flex-col divide-y divide-line p-0 sm:p-0`}>
        {ids.map((id) => {
          const on = !hidden.includes(id);
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div>
                <p className="m-0 text-lg font-bold">{s.secNames[id] ?? id}</p>
                {id === 'booking' && <p className="m-0 text-sm text-subtle">{s.bookingOffNote}</p>}
              </div>
              <button type="button" role="switch" aria-checked={on} aria-label={s.secNames[id] ?? id} disabled={busy === id} onClick={() => toggle(id)}
                className={`flex min-h-12 min-w-[150px] cursor-pointer items-center justify-between gap-3 rounded-full border-2 px-2 text-[15px] font-bold disabled:opacity-60 ${on ? 'border-green-600 bg-green-50 text-green-900' : 'border-input-line bg-white text-subtle'}`}>
                <span className={`h-8 w-8 rounded-full ${on ? 'order-2 bg-green-600' : 'order-1 bg-dot'}`} aria-hidden="true" />
                <span className={`px-2 ${on ? 'order-1' : 'order-2'}`}>{on ? s.shown : s.hiddenOff}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
