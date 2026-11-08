'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import type { GalleryImage } from '@/lib/types';
import { useA } from './AdminLang';
import { PageTitle, UploadButton, api, btn, card, input, useConfirm } from './ui';

type Images = { avatar: string; hero: string };
const ORIGINAL: Images = { avatar: '/avatar.jpg', hero: '/hero-nyc-sunset.jpg' };

export default function PhotosEditor({ images: init, gallery: initGallery }: { images: Images; gallery: GalleryImage[] }) {
  const { s } = useA();
  const { ask, dialog } = useConfirm();
  const [images, setImages] = useState(init);
  const [gallery, setGallery] = useState(initGallery);
  const [dirty, setDirty] = useState<Set<number>>(new Set());

  const setMain = async (key: keyof Images, url: string | null) => {
    if (!(await api('/api/admin/images', 'PUT', { key, url }, s.saveFail))) return;
    setImages((x) => ({ ...x, [key]: url ?? ORIGINAL[key] }));
    toast.success(s.saved);
  };

  const addGallery = async (url: string) => {
    const res = await api<{ image: GalleryImage }>('/api/admin/gallery', 'POST', { url, caption_ua: '', caption_en: '' }, s.saveFail);
    if (!res) return;
    setGallery((g) => [...g, res.image]);
    toast.success(s.saved);
  };
  const edit = (id: number, patch: Partial<GalleryImage>) => {
    setGallery((g) => g.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    setDirty((d) => new Set(d).add(id));
  };
  const saveCaptions = async (g: GalleryImage) => {
    if (!(await api(`/api/admin/gallery/${g.id}`, 'PATCH', { caption_ua: g.caption_ua, caption_en: g.caption_en }, s.saveFail))) return;
    setDirty((d) => { const n = new Set(d); n.delete(g.id); return n; });
    toast.success(s.saved);
  };
  const swap = async (g: GalleryImage, url: string) => {
    if (!(await api(`/api/admin/gallery/${g.id}`, 'PATCH', { url }, s.saveFail))) return;
    setGallery((xs) => xs.map((x) => (x.id === g.id ? { ...x, url } : x)));
    toast.success(s.saved);
  };
  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= gallery.length) return;
    const next = [...gallery];
    [next[i], next[j]] = [next[j], next[i]];
    setGallery(next);
    if (await api('/api/admin/gallery/order', 'PUT', { ids: next.map((x) => x.id) }, s.saveFail)) toast.success(s.saved);
  };
  const remove = async (g: GalleryImage) => {
    if (!(await ask())) return;
    if (!(await api(`/api/admin/gallery/${g.id}`, 'DELETE', undefined, s.saveFail))) return;
    setGallery((xs) => xs.filter((x) => x.id !== g.id));
    toast.success(s.deleted);
  };

  const main: { key: keyof Images; label: string; round: boolean; folder: string }[] = [
    { key: 'avatar', label: s.avatar, round: true, folder: 'avatar' },
    { key: 'hero', label: s.hero, round: false, folder: 'hero' },
  ];

  return (
    <>
      {dialog}
      <PageTitle title={s.photosTitle} sub={s.photoHint} />
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        {main.map((m) => (
          <div key={m.key} className={`${card} flex flex-col gap-4`}>
            <h2 className="m-0 text-lg font-bold">{m.label}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[m.key]} alt="" className={m.round ? 'h-40 w-40 rounded-full object-cover' : 'aspect-video w-full rounded-[14px] object-cover'} />
            <div className="flex flex-wrap gap-2">
              <UploadButton folder={m.folder} label={s.replace} onUploaded={(url) => setMain(m.key, url)} />
              {images[m.key] !== ORIGINAL[m.key] && <button type="button" onClick={() => setMain(m.key, null)} className={btn.ghost}>{s.original}</button>}
            </div>
          </div>
        ))}
      </div>

      <h2 className="m-0 mb-4 font-display text-2xl font-bold">{s.gallery}</h2>
      <ul className="flex flex-col gap-4">
        {gallery.map((g, i) => (
          <li key={g.id} className={`${card} flex flex-col gap-4 md:flex-row`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.url} alt="" className="aspect-[2/1] w-full rounded-[14px] border border-card-line object-cover object-left-top md:w-72" />
            <div className="flex flex-1 flex-col gap-3">
              <label className="flex flex-col gap-1.5 font-bold">{s.captionUa}
                <input value={g.caption_ua} maxLength={300} onChange={(e) => edit(g.id, { caption_ua: e.target.value })} className={input} />
              </label>
              <label className="flex flex-col gap-1.5 font-bold">{s.captionEn}
                <input value={g.caption_en} maxLength={300} onChange={(e) => edit(g.id, { caption_en: e.target.value })} className={input} />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => saveCaptions(g)} disabled={!dirty.has(g.id)} className={btn.primary}>{s.save}</button>
                <UploadButton folder="gallery" label={s.replace} className={btn.ghost} onUploaded={(url) => swap(g, url)} />
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={s.up} className={btn.small}>↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === gallery.length - 1} aria-label={s.down} className={btn.small}>↓</button>
                <button type="button" onClick={() => remove(g)} className={btn.danger}>{s.del}</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-5"><UploadButton folder="gallery" label={s.addPhoto} onUploaded={addGallery} /></div>
    </>
  );
}
