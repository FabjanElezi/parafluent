'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { CloseIcon } from './icons';

/** A review screenshot: tap to see it full size. */
export default function ReviewShot({ src, alt, openLabel, closeLabel }: { src: string; alt: string; openLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const close = () => { setOpen(false); opener.current?.focus(); };
  return (
    <>
      <button ref={opener} type="button" onClick={() => setOpen(true)} aria-label={`${openLabel}: ${alt}`}
        className="block w-full cursor-zoom-in overflow-hidden rounded-[16px] border border-card-line bg-page p-0">
        <Image src={src} alt={alt} width={600} height={800} sizes="(max-width: 640px) 90vw, 360px" className="h-auto max-h-[440px] w-full object-contain" />
      </button>
      <dialog ref={dialog} aria-label={alt} onClose={() => setOpen(false)} onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-black/85">
        {open && (
          <div className="flex h-full w-full items-center justify-center p-3 sm:p-8" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
            <div className="relative h-full w-full max-w-[900px]">
              <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
            </div>
            <button type="button" onClick={close} aria-label={closeLabel} autoFocus
              className="absolute right-3 top-3 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white hover:bg-white/25">
              <CloseIcon />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
