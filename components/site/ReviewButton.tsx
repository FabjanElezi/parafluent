'use client';
import { useEffect, useId, useRef, useState } from 'react';
import type { Content, Lang } from '@/lib/content';
import { CloseIcon } from './icons';
import { StarPicker } from './Stars';

/** Shrinks a phone photo to max 800px JPEG in the browser (fast upload, small file, no HEIC/EXIF surprises). */
async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const scale = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); if (!ctx) throw new Error('no canvas');
    ctx.drawImage(img, 0, 0, w, h);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/jpeg', 0.85));
  } finally { URL.revokeObjectURL(url); }
}

const inputCls = 'w-full min-h-12 rounded-[14px] border border-input-line bg-white px-3.5 text-base text-ink outline-none focus:border-brand aria-[invalid=true]:border-red-600';

/** "Leave a review" button + small pop-up form. Reviews wait for Viktoriia's approval. */
export default function ReviewButton({ t, lang, tone = 'light' }: { t: Content; lang: Lang; tone?: 'light' | 'dark' }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const startedAt = useRef(0);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<{ name?: string; text?: string; consent?: string; photo?: string; rating?: string; form?: string }>({});
  const [rating, setRating] = useState<number | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); startedAt.current = startedAt.current || Date.now(); }
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [open]);

  const close = () => { setOpen(false); opener.current?.focus(); };

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const pickPhoto = async (f: File | undefined) => {
    setErrors((x) => ({ ...x, photo: undefined }));
    if (!f) return;
    try {
      const small = await shrinkPhoto(f);
      setPhoto(small);
      setPreview(URL.createObjectURL(small));
    } catch {
      setPhoto(null); setPreview(null);
      setErrors((x) => ({ ...x, photo: t.reviewPhotoErr }));
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };
  const removePhoto = () => { setPhoto(null); setPreview(null); };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!rating) er.rating = t.errRating;
    if (!name.trim()) er.name = t.errName;
    if (text.trim().length < 3) er.text = t.errReviewText;
    if (!consent) er.consent = t.errConsent;
    setErrors(er);
    if (er.rating) { document.querySelector<HTMLInputElement>(`#${CSS.escape(id)}-stars input`)?.focus(); return; }
    if (er.name) { document.getElementById(`${id}-name`)?.focus(); return; }
    if (er.text) { document.getElementById(`${id}-text`)?.focus(); return; }
    if (er.consent) return;
    setSending(true);
    try {
      const fd = new FormData();
      fd.append('name', name); fd.append('text', text); fd.append('consent', String(consent)); fd.append('rating', String(rating ?? ''));
      fd.append('website', website); fd.append('lang', lang); fd.append('startedAt', String(startedAt.current));
      if (photo) fd.append('photo', photo, 'photo.jpg');
      const r = await fetch('/api/reviews', { method: 'POST', body: fd });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        setErrors(String(d.error || '').startsWith('photo') ? { photo: t.reviewPhotoErr } : { form: t.errGeneric });
        return;
      }
      setDone(true); setName(''); setText(''); setConsent(false); setRating(null); removePhoto();
    } catch { setErrors({ form: t.errGeneric }); }
    finally { setSending(false); }
  };

  const btnCls = tone === 'dark'
    ? 'border-2 border-white bg-transparent text-white hover:bg-white/10'
    : 'border-2 border-brand bg-white text-brand hover:bg-chip';

  return (
    <>
      <button ref={opener} type="button" onClick={() => { setDone(false); setErrors({}); setOpen(true); }}
        className={`inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full px-6 text-base font-bold ${btnCls}`}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
        {t.reviewCta}
      </button>

      <dialog ref={dialog} aria-labelledby={`${id}-title`} onClose={() => setOpen(false)}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-auto h-fit max-h-[92dvh] w-[min(560px,94vw)] overflow-hidden rounded-[24px] bg-page p-0 text-left text-ink shadow-avatar backdrop:bg-[rgba(10,18,40,0.6)]">
        {open && (
          <form noValidate onSubmit={send} className="flex max-h-[92dvh] flex-col">
            <div className="flex flex-none items-center justify-between gap-3 border-b border-line bg-white px-5 py-4">
              <p id={`${id}-title`} className="m-0 font-display text-xl font-bold">{t.reviewFormTitle}</p>
              <button type="button" onClick={close} aria-label={t.closeLabel}
                className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-chip text-chip-ink">
                <CloseIcon size={22} />
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
              {done ? (
                <p role="status" className="m-0 rounded-[14px] bg-green-50 px-4 py-4 text-base font-semibold text-green-900">{t.reviewThanks}</p>
              ) : (
                <>
                  <div id={`${id}-stars`} className="flex flex-col gap-1">
                    <StarPicker value={rating} legend={t.reviewRating} starLabel={(n) => t.ratingLabel.replace('{n}', String(n))} invalid={Boolean(errors.rating)}
                      onChange={(v) => { setRating(v); if (errors.rating) setErrors((x) => ({ ...x, rating: undefined })); }} />
                    {errors.rating && <p role="alert" className="m-0 text-sm font-semibold text-red-700">{errors.rating}</p>}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${id}-name`} className="text-[15px] font-bold">{t.reviewName} <span aria-hidden="true" className="text-brand">*</span></label>
                    <input id={`${id}-name`} value={name} maxLength={80} autoComplete="given-name" aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? `${id}-name-err` : undefined}
                      onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((x) => ({ ...x, name: undefined })); }} className={inputCls} />
                    {errors.name && <p id={`${id}-name-err`} className="m-0 text-sm font-semibold text-red-700">{errors.name}</p>}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={`${id}-text`} className="text-[15px] font-bold">{t.reviewText} <span aria-hidden="true" className="text-brand">*</span></label>
                    <textarea id={`${id}-text`} value={text} rows={6} maxLength={2000} aria-invalid={errors.text ? true : undefined}
                      aria-describedby={errors.text ? `${id}-text-err` : undefined}
                      onChange={(e) => { setText(e.target.value); if (errors.text) setErrors((x) => ({ ...x, text: undefined })); }}
                      className={`${inputCls} py-3 leading-[1.5]`} />
                    {errors.text && <p id={`${id}-text-err`} className="m-0 text-sm font-semibold text-red-700">{errors.text}</p>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[15px] font-bold">{t.reviewPhoto}</span>
                    <div className="flex flex-wrap items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {preview && <img src={preview} alt="" className="h-16 w-16 rounded-full border border-card-line object-cover" />}
                      <input ref={fileRef} id={`${id}-photo`} type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
                      <label htmlFor={`${id}-photo`} className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-input-line bg-white px-4 text-[15px] font-bold text-brand hover:border-brand">
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="15" rx="3" /><circle cx="12" cy="12.5" r="3.5" /><path d="M8 5l1.5-2h5L16 5" /></svg>
                        {preview ? t.reviewPhotoChange : t.reviewPhotoAdd}
                      </label>
                      {preview && <button type="button" onClick={removePhoto} className="min-h-11 cursor-pointer rounded-full border-0 bg-transparent px-2 text-sm font-semibold text-brand underline">{t.reviewPhotoRemove}</button>}
                    </div>
                    {errors.photo && <p role="alert" className="m-0 text-sm font-semibold text-red-700">{errors.photo}</p>}
                  </div>
                  <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                    <label htmlFor={`${id}-website`}>Website</label>
                    <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-[1.5]">
                    <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (errors.consent) setErrors((x) => ({ ...x, consent: undefined })); }}
                      aria-invalid={errors.consent ? true : undefined} className="mt-0.5 h-5 w-5 flex-none accent-[#2F5E9E]" />
                    <span>{t.reviewConsent}</span>
                  </label>
                  {errors.consent && <p role="alert" className="m-0 text-sm font-semibold text-red-700">{errors.consent}</p>}
                  {errors.form && <p role="alert" className="m-0 rounded-[14px] bg-red-50 px-4 py-3 text-[15px] font-semibold text-red-800">{errors.form}</p>}
                </>
              )}
            </div>
            <div className="flex flex-none justify-end gap-3 border-t border-line bg-white px-5 py-4">
              {done ? (
                <button type="button" onClick={close} className="min-h-12 cursor-pointer rounded-full border-0 bg-brand px-7 text-base font-bold text-white hover:bg-brand-dark">{t.closeLabel}</button>
              ) : (
                <button type="submit" disabled={sending} className="min-h-12 w-full cursor-pointer rounded-full border-0 bg-brand px-7 text-base font-bold text-white hover:bg-brand-dark disabled:opacity-60 sm:w-auto">
                  {sending ? t.sending : t.reviewSend}
                </button>
              )}
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
