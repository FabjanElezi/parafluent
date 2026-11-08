'use client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useA } from './AdminLang';
import { FIELD_LABELS, KEY_LABELS } from './i18n';
import { PageTitle, api, btn, card, input, textarea } from './ui';

type Json = string | Json[] | { [k: string]: Json };
type Dict = Record<string, Json>;
type Section = { id: string; label: [string, string]; keys: string[] };
type Props = { sections: Section[]; ua: Dict; en: Dict; defaults: { ua: Dict; en: Dict }; fixed: string[] };

const HIDDEN_FIELDS = new Set(['price']); // prices have their own page

function blank(sample: Json): Json {
  if (typeof sample === 'string') return '';
  if (Array.isArray(sample)) return [];
  return Object.fromEntries(Object.entries(sample).map(([k, v]) => [k, blank(v)]));
}

function Field({ value, onChange, label, fixed, li, s, lang }: {
  value: Json; onChange: (v: Json) => void; label: string; fixed?: boolean; li: 0 | 1; lang: 'uk' | 'en';
  s: { addItem: string; removeItem: string };
}) {
  if (typeof value === 'string') {
    const long = value.length > 70 || value.includes('\n');
    return (
      <label className="flex flex-col gap-1">
        <span className="sr-only">{label}</span>
        {long
          ? <textarea lang={lang} rows={Math.min(10, Math.ceil(value.length / 55) + 1)} value={value} onChange={(e) => onChange(e.target.value)} className={textarea} />
          : <input lang={lang} value={value} onChange={(e) => onChange(e.target.value)} className={input} />}
      </label>
    );
  }
  if (Array.isArray(value)) {
    return (
      <div className="flex flex-col gap-2">
        {value.map((item, i) => (
          <div key={i} className={typeof item === 'string' ? 'flex items-start gap-2' : 'flex flex-col gap-2 rounded-[14px] border border-card-line bg-page p-3'}>
            <div className="min-w-0 flex-1">
              <Field value={item} li={li} lang={lang} s={s} label={`${label} ${i + 1}`} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
            </div>
            {!fixed && (
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={`${s.removeItem} ${i + 1}`}
                className={`${btn.small} self-end border-red-200 text-red-700`}>✕</button>
            )}
          </div>
        ))}
        {!fixed && value.length > 0 && (
          <button type="button" onClick={() => onChange([...value, blank(value[0])])} className={`${btn.small} self-start`}>{s.addItem}</button>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {Object.entries(value).filter(([k]) => !HIDDEN_FIELDS.has(k)).map(([k, v]) => (
        <div key={k} className="flex flex-col gap-1">
          <span className="text-sm font-bold text-subtle">{FIELD_LABELS[k]?.[li] ?? k}</span>
          <Field value={v} li={li} lang={lang} s={s} label={FIELD_LABELS[k]?.[li] ?? k} onChange={(nv) => onChange({ ...value, [k]: nv })} />
        </div>
      ))}
    </div>
  );
}

export default function TextsEditor({ sections, ua, en, defaults, fixed }: Props) {
  const { s, lang } = useA();
  const li: 0 | 1 = lang === 'en' ? 1 : 0;
  const [saved, setSaved] = useState({ ua, en });
  const [cur, setCur] = useState({ ua, en });
  const [busy, setBusy] = useState<string | null>(null);

  const changed = (l: 'ua' | 'en', k: string) => JSON.stringify(cur[l][k]) !== JSON.stringify(saved[l][k]);
  const anyChanged = sections.some((sec) => sec.keys.some((k) => changed('ua', k) || changed('en', k)));

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (anyChanged) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [anyChanged]);

  const set = (l: 'ua' | 'en', k: string, v: Json) => setCur((c) => ({ ...c, [l]: { ...c[l], [k]: v } }));

  const saveSection = async (sec: Section) => {
    const items = (['ua', 'en'] as const).flatMap((l) => sec.keys.filter((k) => changed(l, k)).map((k) => ({ key: k, lang: l, value: cur[l][k] })));
    if (items.length === 0) { toast(s.nothingChanged); return; }
    setBusy(sec.id);
    const res = await api('/api/admin/content', 'PUT', { items }, s.saveFail);
    setBusy(null);
    if (!res) return;
    setSaved((sv) => {
      const next = { ua: { ...sv.ua }, en: { ...sv.en } };
      for (const it of items) next[it.lang][it.key] = it.value;
      return next;
    });
    toast.success(s.saved);
  };

  return (
    <>
      <PageTitle title={s.textsTitle} sub={s.textsSub} />
      <div className="flex flex-col gap-4">
        {sections.map((sec, si) => {
          const secChanged = sec.keys.some((k) => changed('ua', k) || changed('en', k));
          return (
            <details key={sec.id} open={si === 0} className={`${card} group`}>
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-xl font-bold">
                <span>{sec.label[li]} {secChanged && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-sm text-amber-900">●</span>}</span>
                <span aria-hidden="true" className="text-brand transition-transform group-open:rotate-180">▾</span>
              </summary>
              <div className="mt-4 flex flex-col gap-6">
                {sec.keys.map((k) => {
                  const label = KEY_LABELS[k]?.[li] ?? k;
                  const isFixed = fixed.includes(k);
                  return (
                    <div key={k} className="flex flex-col gap-2 border-t border-line pt-4 first:border-t-0 first:pt-0">
                      <h3 className="m-0 text-base font-bold">{label}</h3>
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {(['ua', 'en'] as const).map((l) => (
                          <div key={l} className="flex min-w-0 flex-col gap-1.5">
                            <span className="text-xs font-bold uppercase tracking-wide text-subtle">{l === 'ua' ? s.ua : s.en}</span>
                            <Field value={cur[l][k]} li={li} lang={l === 'ua' ? 'uk' : 'en'} fixed={isFixed} s={s} label={`${label} (${l.toUpperCase()})`} onChange={(v) => set(l, k, v)} />
                            {JSON.stringify(cur[l][k]) !== JSON.stringify(defaults[l][k]) && (
                              <button type="button" onClick={() => set(l, k, structuredClone(defaults[l][k]))} className="self-start cursor-pointer border-0 bg-transparent p-1 text-sm font-semibold text-brand underline">
                                ↺ {s.resetDefault}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => saveSection(sec)} disabled={busy === sec.id || !secChanged} className={btn.primary}>
                    {busy === sec.id ? s.saving : s.save}
                  </button>
                </div>
              </div>
            </details>
          );
        })}
      </div>
      {anyChanged && <p role="status" className="sticky bottom-4 z-30 order-last mb-4 rounded-[14px] bg-amber-100 px-4 py-3 font-bold text-amber-900 shadow-card">{s.unsaved}</p>}
    </>
  );
}
