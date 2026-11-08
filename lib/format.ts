import { TIMEZONE } from './site';

const LOCALE = { ua: 'uk-UA', en: 'en-GB' } as const;

export function dayKey(iso: string): string {
  // YYYY-MM-DD in Kyiv time, used to group slots by day
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}

export function dayLabel(iso: string, lang: 'ua' | 'en'): string {
  const s = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TIMEZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function timeLabel(iso: string, lang: 'ua' | 'en'): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TIMEZONE, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
}

export function slotLabel(iso: string, lang: 'ua' | 'en'): string {
  return `${dayLabel(iso, lang)}, ${timeLabel(iso, lang)}`;
}
