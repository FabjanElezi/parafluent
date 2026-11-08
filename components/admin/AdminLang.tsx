'use client';
import { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { Toaster } from 'react-hot-toast';
import { A, type ALang, type AStrings } from './i18n';

const KEY = 'pf_admin_lang';
const listeners = new Set<() => void>();
function read(): ALang {
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'ua'; } catch { return 'ua'; }
}
function write(l: ALang) {
  try { localStorage.setItem(KEY, l); } catch { /* private mode */ }
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }

const Ctx = createContext<{ lang: ALang; s: AStrings; setLang: (l: ALang) => void }>({ lang: 'ua', s: A.ua, setLang: () => {} });

export function AdminLangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, read, () => 'ua' as ALang);
  useEffect(() => { document.documentElement.lang = lang === 'en' ? 'en' : 'uk'; }, [lang]);
  return (
    <Ctx.Provider value={{ lang, s: A[lang] as AStrings, setLang: write }}>
      {children}
      <Toaster position="top-center" toastOptions={{ duration: 3500, style: { fontSize: 16, fontWeight: 600, padding: '14px 18px', borderRadius: 14 } }} />
    </Ctx.Provider>
  );
}

export const useA = () => useContext(Ctx);

export function LangToggle() {
  const { lang, setLang } = useA();
  const b = 'min-h-10 min-w-12 rounded-full px-3 text-sm font-bold cursor-pointer border-0';
  return (
    <div role="group" aria-label="Мова / Language" className="flex gap-0.5 rounded-full border border-input-line bg-white p-[3px]">
      <button type="button" onClick={() => setLang('ua')} aria-pressed={lang === 'ua'} className={`${b} ${lang === 'ua' ? 'bg-brand text-white' : 'bg-transparent text-brand'}`}>UA</button>
      <button type="button" onClick={() => setLang('en')} aria-pressed={lang === 'en'} className={`${b} ${lang === 'en' ? 'bg-brand text-white' : 'bg-transparent text-brand'}`}>EN</button>
    </div>
  );
}
