'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useA } from './AdminLang';
import { PageTitle, api, btn, card, input } from './ui';

type Format = { title: string; text: string; price: string };
type Data = { ua: Format[]; en: Format[]; fallback: { ua: string; en: string } };

export default function PricesEditor({ initial }: { initial: Data }) {
  const { s } = useA();
  const [d, setD] = useState(initial);
  const [busy, setBusy] = useState(false);

  const setPrice = (lang: 'ua' | 'en', i: number, price: string) =>
    setD((x) => ({ ...x, [lang]: x[lang].map((f, j) => (j === i ? { ...f, price } : f)) }));

  const save = async () => {
    setBusy(true);
    const res = await api('/api/admin/content', 'PUT', {
      items: [
        { key: 'formats', lang: 'ua', value: d.ua },
        { key: 'formats', lang: 'en', value: d.en },
        { key: 'priceOnRequest', lang: 'ua', value: d.fallback.ua },
        { key: 'priceOnRequest', lang: 'en', value: d.fallback.en },
      ],
    }, s.saveFail);
    setBusy(false);
    if (res) toast.success(s.saved);
  };

  return (
    <>
      <PageTitle title={s.pricesTitle} sub={s.pricesSub} />
      <div className="flex flex-col gap-4">
        {d.ua.map((f, i) => (
          <div key={i} className={`${card} flex flex-col gap-3`}>
            <h2 className="m-0 text-xl font-bold">{f.title} <span className="font-normal text-subtle">/ {d.en[i]?.title}</span></h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 font-bold">{s.priceUa}
                <input value={f.price} maxLength={200} placeholder={s.pricePlaceholderUa} onChange={(e) => setPrice('ua', i, e.target.value)} className={input} />
              </label>
              <label className="flex flex-col gap-1.5 font-bold">{s.priceEn}
                <input value={d.en[i]?.price ?? ''} maxLength={200} placeholder={s.pricePlaceholderEn} onChange={(e) => setPrice('en', i, e.target.value)} className={input} />
              </label>
            </div>
          </div>
        ))}
        <div className={`${card} flex flex-col gap-3`}>
          <h2 className="m-0 text-xl font-bold">{s.fallbackText}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 font-bold">{s.ua}
              <input value={d.fallback.ua} maxLength={200} onChange={(e) => setD({ ...d, fallback: { ...d.fallback, ua: e.target.value } })} className={input} />
            </label>
            <label className="flex flex-col gap-1.5 font-bold">{s.en}
              <input value={d.fallback.en} maxLength={200} onChange={(e) => setD({ ...d, fallback: { ...d.fallback, en: e.target.value } })} className={input} />
            </label>
          </div>
        </div>
      </div>
      <div className="sticky bottom-4 mt-6"><button type="button" onClick={save} disabled={busy} className={`${btn.primary} shadow-fab`}>{busy ? s.saving : s.save}</button></div>
    </>
  );
}
