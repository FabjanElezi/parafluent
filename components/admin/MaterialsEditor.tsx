'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import type { Material } from '@/lib/types';
import { useA } from './AdminLang';
import { PageTitle, UploadButton, api, btn, card, input, textarea, useConfirm } from './ui';

type Draft = Omit<Material, 'id' | 'downloads' | 'created_at'>;
const EMPTY: Draft = {
  title_ua: '', title_en: '', description_ua: '', description_en: '', file_url: '', file_name: '', file_size: 0,
  cover_url: null, lang: 'both', visible: true, sort_order: 0,
};
const toDraft = (m: Material): Draft => ({
  title_ua: m.title_ua, title_en: m.title_en, description_ua: m.description_ua, description_en: m.description_en,
  file_url: m.file_url, file_name: m.file_name, file_size: m.file_size, cover_url: m.cover_url, lang: m.lang, visible: m.visible, sort_order: m.sort_order,
});
const mb = (b: number) => (b ? `${(b / 1024 / 1024).toFixed(1)} MB` : '');

export default function MaterialsEditor({ initial }: { initial: Material[] }) {
  const { s, lang } = useA();
  const { ask, dialog } = useConfirm();
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [d, setD] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const sorted = [...items].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const title = (m: Draft) => (lang === 'en' ? m.title_en || m.title_ua : m.title_ua || m.title_en);

  const save = async () => {
    if (!d.title_ua.trim() && !d.title_en.trim()) { toast.error(s.mTitleUa); return; }
    if (!d.file_url) { toast.error(s.mNoFile); return; }
    setBusy(true);
    const res = editing === 'new'
      ? await api<{ material: Material }>('/api/admin/materials', 'POST', d, s.saveFail)
      : await api<{ material: Material }>(`/api/admin/materials/${editing}`, 'PATCH', d, s.saveFail);
    setBusy(false);
    if (!res) return;
    const m = res.material;
    setItems((xs) => (editing === 'new' ? [...xs, m] : xs.map((x) => (x.id === m.id ? m : x))));
    setEditing(null);
    toast.success(s.saved);
  };
  const quick = async (m: Material, patch: Partial<Draft>) => {
    const res = await api<{ material: Material }>(`/api/admin/materials/${m.id}`, 'PATCH', { ...toDraft(m), ...patch }, s.saveFail);
    if (res) setItems((xs) => xs.map((x) => (x.id === m.id ? res.material : x)));
    return res;
  };
  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= sorted.length) return;
    const order = [...sorted];
    [order[i], order[j]] = [order[j], order[i]];
    for (const [k, m] of order.entries()) if (m.sort_order !== k) await quick(m, { sort_order: k });
    toast.success(s.saved);
  };
  const remove = async (m: Material) => {
    if (!(await ask())) return;
    if (!(await api(`/api/admin/materials/${m.id}`, 'DELETE', undefined, s.saveFail))) return;
    setItems((xs) => xs.filter((x) => x.id !== m.id));
    toast.success(s.deleted);
  };

  const form = (
    <div className={`${card} flex flex-col gap-4 border-brand`}>
      <h2 className="m-0 text-xl font-bold">{editing === 'new' ? s.newMaterial : s.edit}</h2>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{s.mFile}</span>
        <div className="flex flex-wrap items-center gap-3">
          {d.file_url && <a href={d.file_url} target="_blank" rel="noopener" className="font-semibold">📄 {d.file_name || 'PDF'} {mb(d.file_size)}</a>}
          <UploadButton folder="materials" kind="pdf" label={d.file_url ? s.mReplacePdf : s.mChoosePdf} className={d.file_url ? btn.ghost : btn.primary}
            onUploaded={(url, f) => setD((x) => ({ ...x, file_url: url, file_name: f.name, file_size: f.size }))} />
        </div>
        <p className="m-0 text-sm text-subtle">{s.mPdfHint}</p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <label className="flex flex-col gap-1.5 font-bold">{s.mTitleUa}
          <input lang="uk" value={d.title_ua} maxLength={200} onChange={(e) => setD({ ...d, title_ua: e.target.value })} className={input} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{s.mTitleEn}
          <input lang="en" value={d.title_en} maxLength={200} onChange={(e) => setD({ ...d, title_en: e.target.value })} className={input} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{s.mDescUa}
          <textarea lang="uk" rows={3} value={d.description_ua} maxLength={1500} onChange={(e) => setD({ ...d, description_ua: e.target.value })} className={textarea} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{s.mDescEn}
          <textarea lang="en" rows={3} value={d.description_en} maxLength={1500} onChange={(e) => setD({ ...d, description_en: e.target.value })} className={textarea} />
        </label>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-bold">{s.mCover}</span>
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {d.cover_url && <img src={d.cover_url} alt="" className="h-28 w-20 rounded-lg border border-card-line object-cover object-top" />}
          <UploadButton folder="covers" label={s.mChooseCover} className={btn.ghost} onUploaded={(url) => setD((x) => ({ ...x, cover_url: url }))} />
          {d.cover_url && <button type="button" onClick={() => setD({ ...d, cover_url: null })} className={btn.small}>{s.removePhoto}</button>}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 font-bold">{s.rLang}
          <select value={d.lang} onChange={(e) => setD({ ...d, lang: e.target.value as Draft['lang'] })} className={input}>
            <option value="both">{s.rLangBoth}</option><option value="ua">{s.rLangUa}</option><option value="en">{s.rLangEn}</option>
          </select>
        </label>
        <label className="flex min-h-12 cursor-pointer items-center gap-3 self-end text-lg font-bold">
          <input type="checkbox" checked={d.visible} onChange={(e) => setD({ ...d, visible: e.target.checked })} className="h-6 w-6 accent-[#2F5E9E]" />
          {s.mVisible}
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} disabled={busy} className={btn.primary}>{busy ? s.saving : s.save}</button>
        <button type="button" onClick={() => setEditing(null)} className={btn.ghost}>{s.cancel}</button>
      </div>
    </div>
  );

  return (
    <>
      {dialog}
      <PageTitle title={s.materialsTitle} sub={s.materialsSub} />
      {editing === null && <div className="mb-5"><button type="button" onClick={() => { setD({ ...EMPTY, sort_order: items.length }); setEditing('new'); }} className={btn.primary}>+ {s.newMaterial}</button></div>}
      {editing === 'new' && <div className="mb-5">{form}</div>}
      {sorted.length === 0 && editing !== 'new' && <p className={`${card} text-muted`}>{s.noMaterials}</p>}
      <ul className="flex flex-col gap-4">
        {sorted.map((m, i) => (
          <li key={m.id}>
            {editing === m.id ? form : (
              <div className={`${card} flex flex-col gap-4 sm:flex-row`}>
                {m.cover_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={m.cover_url} alt="" className="h-36 w-26 flex-none rounded-lg border border-card-line object-cover object-top" />
                  : <div aria-hidden="true" className="flex h-36 w-26 flex-none items-center justify-center rounded-lg bg-chip font-bold text-chip-ink">PDF</div>}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="m-0 text-lg font-bold">{title(m)}</p>
                    <span className={`rounded-full px-3 py-1 text-sm font-bold ${m.visible ? 'bg-green-100 text-green-900' : 'bg-gray-200 text-gray-700'}`}>{m.visible ? s.approved : s.hidden}</span>
                    <span className="rounded-full bg-chip px-3 py-1 text-sm font-bold text-chip-ink">{m.lang === 'both' ? 'UA + EN' : m.lang.toUpperCase()}</span>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-900">⬇ {s.mDownloads(m.downloads)}</span>
                  </div>
                  <p className="m-0 text-sm text-muted">{lang === 'en' ? m.description_en || m.description_ua : m.description_ua || m.description_en}</p>
                  <a href={m.file_url} target="_blank" rel="noopener" className="text-sm font-semibold">📄 {m.file_name || s.mOpen} {mb(m.file_size)}</a>
                  <div className="mt-auto flex flex-wrap gap-2 pt-1">
                    <button type="button" onClick={async () => { if (await quick(m, { visible: !m.visible })) toast.success(s.saved); }} className={m.visible ? btn.ghost : btn.primary}>
                      {m.visible ? s.unapprove : s.approve}
                    </button>
                    <button type="button" onClick={() => { setD(toDraft(m)); setEditing(m.id); }} className={btn.ghost}>{s.edit}</button>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={s.up} className={btn.small}>↑</button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === sorted.length - 1} aria-label={s.down} className={btn.small}>↓</button>
                    <button type="button" onClick={() => remove(m)} className={btn.danger}>{s.del}</button>
                  </div>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
