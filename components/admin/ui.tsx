'use client';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useA } from './AdminLang';

export const btn = {
  primary: 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-brand px-6 text-base font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50',
  ghost: 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-input-line bg-white px-5 text-base font-bold text-brand hover:border-brand disabled:cursor-not-allowed disabled:opacity-50',
  danger: 'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-red-200 bg-white px-5 text-base font-bold text-red-700 hover:border-red-600 hover:bg-red-50 disabled:opacity-50',
  small: 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border-2 border-input-line bg-white px-3 text-sm font-bold text-brand hover:border-brand disabled:cursor-not-allowed disabled:opacity-40',
};
export const input = 'w-full min-h-12 rounded-[14px] border border-input-line bg-white px-3.5 text-base outline-none focus:border-brand';
export const textarea = 'w-full rounded-[14px] border border-input-line bg-white px-3.5 py-3 text-base leading-[1.5] outline-none focus:border-brand';
export const card = 'rounded-[22px] border border-card-line bg-white p-4 sm:p-6 shadow-card';

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6 flex flex-col gap-2">
      <h1 className="m-0 font-display text-[28px] font-bold sm:text-[34px]">{title}</h1>
      {sub && <p className="m-0 max-w-[760px] text-base leading-[1.6] text-muted">{sub}</p>}
    </div>
  );
}

/** fetch + JSON + toast on failure. Returns the parsed body, or null on error. */
export async function api<T = Record<string, unknown>>(url: string, method: string, body?: unknown, failMsg = 'Error'): Promise<T | null> {
  try {
    const r = await fetch(url, {
      method,
      headers: body instanceof FormData || body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body instanceof FormData ? body : body === undefined ? undefined : JSON.stringify(body),
    });
    if (r.status === 401) { window.location.href = '/admin/login'; return null; }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) { toast.error(`${failMsg}${data?.error ? ` (${data.error})` : ''}`); return null; }
    return data as T;
  } catch {
    toast.error(failMsg);
    return null;
  }
}

/** A friendly "are you sure?" dialog with big buttons, instead of the browser's tiny confirm(). */
export function useConfirm() {
  const { s } = useA();
  const ref = useRef<HTMLDialogElement>(null);
  const [msg, setMsg] = useState('');
  const resolver = useRef<(v: boolean) => void>(() => {});
  const ask = (message?: string) => new Promise<boolean>((resolve) => {
    setMsg(message ?? s.confirmDelete);
    resolver.current = resolve;
    ref.current?.showModal();
  });
  const done = (v: boolean) => { ref.current?.close(); resolver.current(v); };
  const dialog = (
    <dialog ref={ref} onCancel={() => resolver.current(false)} className="m-auto w-[min(92vw,440px)] rounded-[22px] border-0 p-6 shadow-card backdrop:bg-black/50">
      <p className="m-0 mb-6 text-lg font-semibold leading-[1.5]">{msg}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" autoFocus onClick={() => done(false)} className={btn.ghost}>{s.cancel}</button>
        <button type="button" onClick={() => done(true)} className="inline-flex min-h-12 cursor-pointer items-center rounded-full border-0 bg-red-700 px-6 text-base font-bold text-white hover:bg-red-800">{s.yesDelete}</button>
      </div>
    </dialog>
  );
  return { ask, dialog };
}

/** Big "choose photo" button that uploads to Vercel Blob and returns the URL. */
export function UploadButton({ folder, label, onUploaded, className }: { folder: string; label: string; onUploaded: (url: string) => void | Promise<void>; className?: string }) {
  const { s } = useA();
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast.error(s.uploadFail + ' (max 8 MB)'); return; }
    setBusy(true);
    const fd = new FormData();
    fd.append('file', f);
    fd.append('folder', folder);
    const res = await api<{ url: string }>('/api/admin/upload', 'POST', fd, s.uploadFail);
    if (res?.url) await onUploaded(res.url);
    setBusy(false);
    if (ref.current) ref.current.value = '';
  };
  return (
    <>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => onFile(e.target.files?.[0])} />
      <button type="button" disabled={busy} onClick={() => ref.current?.click()} className={className ?? btn.primary}>
        {busy ? s.uploading : label}
      </button>
    </>
  );
}
