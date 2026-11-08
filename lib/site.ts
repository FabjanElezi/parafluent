export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const LINKS = {
  telegram: 'https://t.me/para_fluent',
  instagram: 'https://www.instagram.com/parafluent_/',
  tiktok: 'https://www.tiktok.com/@parafluent_',
} as const;

export const LANG_COOKIE = 'pf_lang';
export const TIMEZONE = 'Europe/Kyiv';

export function pathFor(lang: 'ua' | 'en'): string {
  return lang === 'en' ? '/en' : '/';
}
