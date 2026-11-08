'use client';
import { useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import type { Content } from '@/lib/content';
import { ChevronLeft, ChevronRight } from './icons';

export default function LessonsCarousel({ t }: { t: Content }) {
  const titles = [t.whoTitle, t.formatsTitle, t.approachTitle];
  const n = titles.length;
  const [idx, setIdx] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = (i: number, focus = false) => {
    const next = ((i % n) + n) % n;
    setIdx(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  // Arrow keys move between tabs (WAI-ARIA tabs pattern)
  const onTabKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1, true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1, true); }
    else if (e.key === 'Home') { e.preventDefault(); go(0, true); }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1, true); }
  };

  // Horizontal swipe on phones; ignores mostly-vertical scrolling
  const onTouchStart = (e: TouchEvent) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (e: TouchEvent) => {
    const s = touch.current; touch.current = null;
    if (!s) return;
    const dx = e.changedTouches[0].clientX - s.x;
    const dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1));
  };

  const tabBase = 'min-h-11 flex-none cursor-pointer whitespace-nowrap rounded-full border-2 px-5 text-[15px] font-bold';
  const card = 'flex flex-col gap-3 rounded-[22px] border border-card-line bg-page';

  return (
    <section id="lessons" aria-label={t.carouselLabel} className="mx-auto flex max-w-[1120px] flex-col gap-7 px-4 py-16 sm:px-6 md:py-20">
      <div role="tablist" aria-label={t.carouselLabel} className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" onKeyDown={onTabKey}>
        {titles.map((label, i) => (
          <button
            key={i}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`lessons-tab-${i}`}
            aria-selected={i === idx}
            aria-controls="lessons-panel"
            tabIndex={i === idx ? 0 : -1}
            onClick={() => go(i)}
            className={i === idx ? `${tabBase} border-brand bg-brand text-white` : `${tabBase} border-input-line bg-white text-brand hover:border-brand`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="lessons-panel"
        aria-labelledby={`lessons-tab-${idx}`}
        tabIndex={0}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="flex min-w-0 flex-col gap-[22px] rounded-[28px] border border-card-line bg-white p-5 shadow-card sm:p-9 md:min-h-[520px]"
      >
        <h2 className="sr-only">{titles[idx]}</h2>

        {idx === 0 && (
          <>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
              {t.groups.map((g, i) => (
                <div key={i} className={`${card} p-6`}>
                  <div className="flex flex-col gap-1">
                    <h3 className="m-0 text-[22px] font-bold">{g.title}</h3>
                    <p className="m-0 text-[15px] font-bold text-brand">{g.subtitle}</p>
                  </div>
                  <ul className="m-0 flex list-disc flex-col gap-[7px] pl-5 text-[15px] leading-[1.5] text-muted">
                    {g.bullets.map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </div>
            <p className="m-0 rounded-[14px] bg-chip px-5 py-3.5 text-base font-semibold text-ink">{t.levels}</p>
          </>
        )}

        {idx === 1 && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
            {t.formats.map((f, i) => (
              <div key={i} className={`${card} p-7`}>
                <h3 className="m-0 text-[22px] font-bold">{f.title}</h3>
                <p className="m-0 text-base leading-[1.6] text-muted">{f.text}</p>
                <p className="mt-2 text-[17px] font-bold text-brand">{f.price?.trim() ? f.price : t.priceOnRequest}</p>
              </div>
            ))}
          </div>
        )}

        {idx === 2 && (
          <>
            <p className="m-0 text-[17px] leading-[1.65] text-muted">{t.approachIntro}</p>
            <h3 className="m-0 text-lg font-bold">{t.approachListTitle}</h3>
            <ul className="m-0 flex list-disc flex-col gap-[7px] pl-5 text-base leading-[1.5] text-muted">
              {t.approach.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
            <p className="m-0 text-base leading-[1.6] text-muted">{t.approachNeeds}</p>
            <p className="m-0 rounded-[20px] bg-chip px-[26px] py-[22px] font-display text-xl font-bold leading-[1.45] text-navy">{t.goal}</p>
          </>
        )}
      </div>

      <div className="flex items-center justify-center gap-3.5">
        <button type="button" onClick={() => go(idx - 1)} aria-label={t.prevLabel} aria-controls="lessons-panel"
          className="flex h-[52px] w-[52px] flex-none cursor-pointer items-center justify-center rounded-full border-2 border-brand bg-white text-brand hover:bg-chip">
          <ChevronLeft />
        </button>
        <div className="flex gap-1">
          {titles.map((label, i) => (
            <button key={i} type="button" onClick={() => go(i)} aria-label={label} aria-current={i === idx ? 'true' : undefined}
              className="flex h-7 w-7 cursor-pointer items-center justify-center border-0 bg-transparent p-0">
              <span className={i === idx ? 'block h-2.5 w-[22px] rounded-full bg-brand' : 'block h-2.5 w-2.5 rounded-full bg-dot'} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(idx + 1)} aria-label={t.nextLabel} aria-controls="lessons-panel"
          className="flex h-[52px] w-[52px] flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-brand text-white hover:bg-brand-dark">
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
