'use client';
import { useId, useState } from 'react';

const STAR = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z';

/** Read-only stars, e.g. ★★★★☆ (rating can be a decimal for averages). */
export function StarRow({ rating, size = 18, label }: { rating: number; size?: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - (i - 1)));
        return (
          <svg key={i} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24">
            <defs><linearGradient id={`g${i}-${Math.round(fill * 100)}`}><stop offset={`${fill * 100}%`} stopColor="#F2B84B" /><stop offset={`${fill * 100}%`} stopColor="#D5DEEA" /></linearGradient></defs>
            <path d={STAR} fill={`url(#g${i}-${Math.round(fill * 100)})`} />
          </svg>
        );
      })}
    </span>
  );
}

/** 1–5 star picker made of real radio buttons (keyboard + screen-reader friendly). */
export function StarPicker({ value, onChange, legend, starLabel, noneLabel, invalid, size = 36 }: {
  value: number | null; onChange: (v: number | null) => void; legend: string;
  starLabel: (n: number) => string; noneLabel?: string; invalid?: boolean; size?: number;
}) {
  const name = useId();
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? value ?? 0;
  return (
    <fieldset className="m-0 border-0 p-0" aria-invalid={invalid || undefined}>
      <legend className="mb-1.5 p-0 text-[15px] font-bold">{legend}</legend>
      <div className="flex flex-wrap items-center gap-1" onMouseLeave={() => setHover(null)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="relative cursor-pointer" onMouseEnter={() => setHover(n)}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span className="sr-only">{starLabel(n)}</span>
            <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
              className="block rounded-md transition-transform peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#2F5E9E] hover:scale-110">
              <path d={STAR} fill={n <= shown ? '#F2B84B' : '#D5DEEA'} />
            </svg>
          </label>
        ))}
        {noneLabel && value !== null && (
          <button type="button" onClick={() => onChange(null)} className="ml-2 min-h-11 cursor-pointer border-0 bg-transparent px-1 text-sm font-semibold text-brand underline">{noneLabel}</button>
        )}
      </div>
    </fieldset>
  );
}
