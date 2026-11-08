'use client';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Content, Lang } from '@/lib/content';
import type { GalleryImage } from '@/lib/types';
import { ChevronLeft, ChevronRight, CloseIcon } from './icons';

export default function Gallery({ t, lang, items }: { t: Content; lang: Lang; items: GalleryImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const cap = (g: GalleryImage) => (lang === 'en' ? g.caption_en : g.caption_ua) || g.caption_ua || g.caption_en;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  if (items.length === 0) return null;

  const show = (i: number) => setOpen(((i % items.length) + items.length) % items.length);
  const close = () => { setOpen(null); opener.current?.focus(); };
  const cur = open !== null ? items[open] : null;

  return (
    <section id="inside" aria-labelledby="inside-title" className="mx-auto flex max-w-[1120px] flex-col gap-[18px] px-4 pb-16 sm:px-6 md:pb-20">
      <h2 id="inside-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.insideTitle}</h2>
      <p className="m-0 max-w-[720px] text-[17px] leading-[1.6] text-muted">{t.insideSub}</p>
      <ul className="shots" aria-label={t.insideTitle}>
        {items.map((g, i) => (
          <li key={g.id}>
            <figure className="m-0 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={(e) => { opener.current = e.currentTarget; show(i); }}
                aria-label={`${t.openImage}: ${cap(g)}`}
                className="block cursor-zoom-in overflow-hidden rounded-[22px] border border-card-line bg-white p-0 shadow-shot"
              >
                <Image
                  src={g.url}
                  alt={cap(g)}
                  width={1280}
                  height={640}
                  sizes="(max-width: 980px) 88vw, 860px"
                  className="aspect-[1280/640] h-auto w-full object-cover object-left-top"
                />
              </button>
              <figcaption className="text-[15px] font-semibold text-muted">{cap(g)}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {items.length > 1 && <p className="m-0 text-sm text-subtle">{t.swipeHint}</p>}

      <dialog
        ref={dialog}
        aria-label={cur ? cap(cur) : t.insideTitle}
        onClose={() => { if (open !== null) close(); }}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' && open !== null) show(open + 1);
          if (e.key === 'ArrowLeft' && open !== null) show(open - 1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-white"
      >
        {cur && (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-3 sm:p-6" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
            <div className="relative h-[calc(100dvh-120px)] w-full max-w-[1600px]">
              <Image src={cur.url} alt={cap(cur)} fill sizes="100vw" className="object-contain" />
            </div>
            <p className="m-0 max-w-[900px] text-center text-[15px] font-semibold">{cap(cur)}</p>
            <button type="button" onClick={close} aria-label={t.closeLabel} autoFocus
              className="absolute right-3 top-3 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white hover:bg-white/25">
              <CloseIcon />
            </button>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => show(open! - 1)} aria-label={t.prevLabel}
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white hover:bg-white/25">
                  <ChevronLeft />
                </button>
                <button type="button" onClick={() => show(open! + 1)} aria-label={t.nextLabel}
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/15 text-white hover:bg-white/25">
                  <ChevronRight />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
