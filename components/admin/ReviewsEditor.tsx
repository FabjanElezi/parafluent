'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Review } from '@/lib/types';
import { useA } from './AdminLang';
import { PageTitle, UploadButton, api, btn, card, input, textarea, useConfirm } from './ui';
import { StarPicker, StarRow } from '../site/Stars';

type Draft = { name: string; text: string; photo_url: string; image_url: string; rating: number | null; lang: Review['lang']; approved: boolean; sort_order: number };
const EMPTY: Draft = { name: '', text: '', photo_url: '', image_url: '', rating: 5, lang: 'both', approved: true, sort_order: 0 };
const toDraft = (r: Review): Draft => ({ name: r.name, text: r.text, photo_url: r.photo_url ?? '', image_url: r.image_url ?? '', rating: r.rating ?? null, lang: r.lang, approved: r.approved, sort_order: r.sort_order });

export default function ReviewsEditor({ initial }: { initial: Review[] }) {
  const { s } = useA();
  const { ask, dialog } = useConfirm();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);

  const pending = (r: Review) => (r.source === 'site' && !r.approved ? 0 : 1);
  const sorted = [...items].sort((a, b) => pending(a) - pending(b) || a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at));

  const startNew = () => { setDraft({ ...EMPTY, sort_order: items.length }); setEditing('new'); };
  const startEdit = (r: Review) => { setDraft(toDraft(r)); setEditing(r.id); };

  const save = async () => {
    if (!draft.image_url && (!draft.name.trim() || !draft.text.trim())) { toast.error(s.rNeedTextOrShot); return; }
    setBusy(true);
    const res = editing === 'new'
      ? await api<{ review: Review }>('/api/admin/reviews', 'POST', draft, s.saveFail)
      : await api<{ review: Review }>(`/api/admin/reviews/${editing}`, 'PATCH', draft, s.saveFail);
    setBusy(false);
    if (!res) return;
    const r = { ...res.review, created_at: new Date(res.review.created_at).toISOString() };
    setItems((xs) => (editing === 'new' ? [...xs, r] : xs.map((x) => (x.id === r.id ? r : x))));
    setEditing(null);
    toast.success(s.saved);
  };

  const quick = async (r: Review, patch: Partial<Draft>) => {
    const res = await api<{ review: Review }>(`/api/admin/reviews/${r.id}`, 'PATCH', { ...toDraft(r), ...patch }, s.saveFail);
    if (!res) return null;
    const nr = { ...res.review, created_at: new Date(res.review.created_at).toISOString() };
    setItems((xs) => xs.map((x) => (x.id === nr.id ? nr : x)));
    return nr;
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const order = [...sorted];
    [order[i], order[j]] = [order[j], order[i]];
    // give everyone a clean 0..n order
    for (const [k, r] of order.entries()) if (r.sort_order !== k) await quick(r, { sort_order: k });
    toast.success(s.saved);
  };

  const remove = async (r: Review) => {
    if (!(await ask())) return;
    if (!(await api(`/api/admin/reviews/${r.id}`, 'DELETE', undefined, s.saveFail))) return;
    setItems((xs) => xs.filter((x) => x.id !== r.id));
    toast.success(s.deleted);
  };

  const form = (
    <div className={`${card} flex flex-col gap-4 border-brand`}>
      <h2 className="m-0 text-xl font-bold">{editing === 'new' ? s.newReview : s.edit}</h2>
      <StarPicker value={draft.rating} onChange={(v) => setDraft((d) => ({ ...d, rating: v }))} legend={s.rStars}
        starLabel={(n) => `${n} / 5`} noneLabel={s.rNoStars} size={32} />
      <label className="flex flex-col gap-1.5 font-bold">{s.rName}
        <input value={draft.name} maxLength={120} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={input} />
      </label>
      <label className="flex flex-col gap-1.5 font-bold">{s.rText}
        <textarea rows={6} value={draft.text} maxLength={3000} onChange={(e) => setDraft({ ...draft, text: e.target.value })} className={textarea} />
      </label>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{s.rPhoto}</span>
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {draft.photo_url && <img src={draft.photo_url} alt="" className="h-16 w-16 rounded-full object-cover" />}
          <UploadButton folder="reviews" label={s.replace} className={btn.ghost} onUploaded={(url) => setDraft((d) => ({ ...d, photo_url: url }))} />
          {draft.photo_url && <button type="button" onClick={() => setDraft({ ...draft, photo_url: '' })} className={btn.small}>{s.removePhoto}</button>}
        </div>
      </div>
      <div className="flex flex-col gap-2 rounded-[14px] bg-page p-3">
        <span className="font-bold">{s.rScreenshot}</span>
        <span className="text-sm text-subtle">{s.rScreenshotHint}</span>
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {draft.image_url && <img src={draft.image_url} alt="" className="h-32 max-w-[180px] rounded-lg border border-card-line object-contain" />}
          <UploadButton folder="reviews" label={draft.image_url ? s.replace : s.rAddScreenshot} className={btn.ghost} onUploaded={(url) => setDraft((d) => ({ ...d, image_url: url }))} />
          {draft.image_url && <button type="button" onClick={() => setDraft({ ...draft, image_url: '' })} className={btn.small}>{s.removePhoto}</button>}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 font-bold">{s.rLang}
          <select value={draft.lang} onChange={(e) => setDraft({ ...draft, lang: e.target.value as Draft['lang'] })} className={input}>
            <option value="both">{s.rLangBoth}</option><option value="ua">{s.rLangUa}</option><option value="en">{s.rLangEn}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{s.rOrder}
          <input type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) || 0 })} className={input} />
        </label>
      </div>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg font-bold">
        <input type="checkbox" checked={draft.approved} onChange={(e) => setDraft({ ...draft, approved: e.target.checked })} className="h-6 w-6 accent-[#2F5E9E]" />
        {s.rApproved}
      </label>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} disabled={busy} className={btn.primary}>{busy ? s.saving : s.save}</button>
        <button type="button" onClick={() => setEditing(null)} className={btn.ghost}>{s.cancel}</button>
      </div>
    </div>
  );

  return (
    <>
      {dialog}
      <PageTitle title={s.reviewsTitle} sub={s.reviewsSub} />
      {editing === null && <div className="mb-5"><button type="button" onClick={startNew} className={btn.primary}>+ {s.newReview}</button></div>}
      {editing === 'new' && <div className="mb-5">{form}</div>}
      {sorted.length === 0 && editing !== 'new' && <p className={`${card} text-muted`}>{s.noReviews}</p>}
      <ul className="flex flex-col gap-4">
        {sorted.map((r, i) => (
          <li key={r.id}>
            {editing === r.id ? form : (
              <div className={card}>
                <div className="mb-2 flex flex-wrap items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.photo_url && <img src={r.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />}
                  <p className="m-0 text-lg font-bold">{r.name || (r.image_url ? s.rScreenshotOnly : '—')}</p>
                  {r.rating ? <StarRow rating={r.rating} label={`${r.rating} / 5`} /> : null}
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${r.approved ? 'bg-green-100 text-green-900' : 'bg-gray-200 text-gray-700'}`}>{r.approved ? s.approved : s.hidden}</span>
                  <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-chip-ink">{r.lang === 'both' ? 'UA + EN' : r.lang.toUpperCase()}</span>
                  {r.source === 'site' && !r.approved && <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">✉ {s.fromSite}</span>}
                </div>
                {r.text && <p className="m-0 mb-3 whitespace-pre-line text-muted">{r.text}</p>}
                {r.image_url && (
                  <a href={r.image_url} target="_blank" rel="noopener" className="mb-4 inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.image_url} alt="" className="max-h-56 max-w-full rounded-lg border border-card-line object-contain" />
                  </a>
                )}
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={async () => { if (await quick(r, { approved: !r.approved })) toast.success(s.saved); }} className={r.approved ? btn.ghost : btn.primary}>
                    {r.approved ? s.unapprove : s.approve}
                  </button>
                  <button type="button" onClick={() => startEdit(r)} className={btn.ghost}>{s.edit}</button>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={s.up} className={btn.small}>↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === sorted.length - 1} aria-label={s.down} className={btn.small}>↓</button>
                  <button type="button" onClick={() => remove(r)} className={btn.danger}>{s.del}</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
