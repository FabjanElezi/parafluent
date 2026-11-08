'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useA } from './AdminLang';
import { PageTitle, btn, card } from './ui';

function Step({ n, done, children }: { n: number; done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-full font-bold ${done ? 'bg-green-600 text-white' : 'bg-chip text-chip-ink'}`}>{done ? '✓' : n}</span>
      <div className="flex flex-col gap-1 pt-1.5 text-[15px] leading-[1.55]">{children}</div>
    </li>
  );
}

export default function TelegramSetup({ tokenSet, chatName, fromEnv }: { tokenSet: boolean; chatName: string | null; fromEnv: boolean }) {
  const { s } = useA();
  const [chat, setChat] = useState(chatName);
  const [busy, setBusy] = useState(false);

  const call = async (action: 'connect' | 'test' | 'disconnect') => {
    setBusy(true);
    try {
      const r = await fetch('/api/admin/telegram', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
      if (r.status === 401) { window.location.href = '/admin/login'; return; }
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { toast.error(d.error === 'no_chat' ? s.tgNoChat : d.error === 'no_token' ? s.tgNoToken : s.saveFail); return; }
      if (action === 'connect') { setChat(d.chat?.name || d.chat?.id || '✓'); toast.success(s.tgConnected); }
      if (action === 'test') toast.success(s.tgTestSent);
      if (action === 'disconnect') { setChat(null); toast.success(s.saved); }
    } finally { setBusy(false); }
  };


  return (
    <>
      <PageTitle title={s.tgTitle} sub={s.tgSub} />
      <div className={`${card} mb-5 flex flex-wrap items-center gap-3`}>
        <span className={`rounded-full px-3 py-1.5 text-sm font-bold ${chat && tokenSet ? 'bg-green-100 text-green-900' : 'bg-gray-200 text-gray-700'}`}>
          {chat && tokenSet ? `✓ ${s.tgOn}${chat !== '✓' ? `: ${chat}` : ''}` : s.tgOff}
        </span>
        {chat && tokenSet && <button type="button" disabled={busy} onClick={() => call('test')} className={btn.ghost}>{s.tgTest}</button>}
        {chat && tokenSet && !fromEnv && <button type="button" disabled={busy} onClick={() => call('disconnect')} className={btn.small}>{s.tgDisconnect}</button>}
      </div>
      <ol className={`${card} m-0 flex list-none flex-col gap-5`}>
        <Step n={1} done={tokenSet}><b>{s.tgStep1a}</b><span className="text-muted">{s.tgStep1b}</span></Step>
        <Step n={2} done={tokenSet}><b>{s.tgStep2a}</b><span className="text-muted">{tokenSet ? s.tgTokenOk : s.tgStep2b}</span></Step>
        <Step n={3} done={Boolean(chat)}><b>{s.tgStep3a}</b><span className="text-muted">{s.tgStep3b}</span></Step>
        <Step n={4} done={Boolean(chat)}>
          <b>{s.tgStep4a}</b>
          <div className="pt-1"><button type="button" disabled={busy || !tokenSet} onClick={() => call('connect')} className={btn.primary}>{busy ? s.saving : s.tgConnect}</button></div>
        </Step>
      </ol>
    </>
  );
}
