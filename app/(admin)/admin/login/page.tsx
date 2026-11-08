'use client';
import { useState } from 'react';
import { useA, LangToggle } from '@/components/admin/AdminLang';
import { btn, input } from '@/components/admin/ui';

export default function LoginPage() {
  const { s } = useA();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      if (r.ok) { window.location.href = '/admin'; return; }
      setError(r.status === 429 ? s.tooMany : r.status === 500 ? s.loginNotSet : s.wrongLogin);
    } catch { setError(s.wrongLogin); }
    setBusy(false);
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex items-center justify-between">
          <p className="m-0 font-display text-[26px] font-bold">Para<span className="text-brand">Fluent</span></p>
          <LangToggle />
        </div>
        <form onSubmit={submit} className="flex flex-col gap-5 rounded-[28px] border border-card-line bg-white p-6 shadow-card sm:p-8">
          <h1 className="m-0 text-2xl font-bold">{s.panel}</h1>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="font-bold">{s.email}</label>
            <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="font-bold">{s.password}</label>
            <div className="flex gap-2">
              <input id="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
              <button type="button" onClick={() => setShowPw((v) => !v)} aria-pressed={showPw} className={btn.small}>{showPw ? s.hide : s.show}</button>
            </div>
          </div>
          {error && <p role="alert" className="m-0 rounded-[14px] bg-red-50 px-4 py-3 font-semibold text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className={btn.primary}>{busy ? '…' : s.login}</button>
        </form>
      </div>
    </main>
  );
}
