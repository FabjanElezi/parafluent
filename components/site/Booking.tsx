'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Content, Lang } from '@/lib/content';
import { TEST, levelFor, scoreTest } from '@/lib/level-test';
import { dayKey, dayLabel, slotLabel, timeLabel } from '@/lib/format';
import { LINKS } from '@/lib/site';
import { CloseIcon, SendIcon } from './icons';

type QKey = 'who' | 'goal' | 'level' | 'hard' | 'fmt';
type SlotRow = { id: number; starts_at: string };
type TestState = 'run' | 'done' | 'skipped';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { who: -1, goal: -1, level: -1, hard: -1, fmt: -1 } as Record<QKey, number>;
// On phones the questionnaire is split into small screens: contact → who/goal → level → hardest/format
const SUBSTEPS: QKey[][] = [[], ['who', 'goal'], ['level'], ['hard', 'fmt']];

const btnPrimary = 'min-h-[52px] cursor-pointer rounded-full border-0 bg-brand px-7 text-base font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-dot';
const btnGhost = 'min-h-[52px] cursor-pointer rounded-full border-2 border-input-line bg-white px-6 text-base font-bold text-brand hover:border-brand';
const inputCls = 'min-h-12 rounded-[14px] border border-input-line bg-white px-3.5 text-base outline-none focus:border-brand aria-[invalid=true]:border-red-600';

// Phone = narrower than 768px. On the server (and first paint) we assume desktop.
const PHONE_MQ = '(max-width: 767px)';
function usePhone() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(PHONE_MQ); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => window.matchMedia(PHONE_MQ).matches,
    () => false,
  );
}

export default function Booking({ t, lang }: { t: Content; lang: Lang }) {
  const phone = usePhone();
  const [open, setOpen] = useState(false); // phone: full-screen sheet
  const [step, setStep] = useState(1);
  const [sub, setSub] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: people never see or fill this
  const [ans, setAns] = useState(EMPTY);
  const [testAnswers, setTestAnswers] = useState<number[]>([]);
  const [testState, setTestState] = useState<TestState>('run');
  const [slots, setSlots] = useState<SlotRow[] | null>(null);
  const [slotsError, setSlotsError] = useState(false);
  const [slotId, setSlotId] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [bookedAt, setBookedAt] = useState<string | null>(null);
  const startedAt = useRef(0); // set on mount; used by the server's "too fast = bot" check
  const panel = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const firstRender = useRef(true);
  const sheet = phone; // layout switch

  useEffect(() => { startedAt.current = Date.now(); }, []);

  // Move keyboard / screen-reader focus (and on phones, scroll) to the top of the new step
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    panel.current?.scrollTo?.({ top: 0 });
    panel.current?.focus({ preventScroll: true });
  }, [step, testState, sub]);

  // Phone: keep the current step visible in the swipeable step row
  useEffect(() => {
    if (!sheet || !open) return;
    dialog.current?.querySelector('ol li[aria-current="step"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [sheet, open, step, sub]);

  // Phone: open/close the sheet, lock the page behind it
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && sheet && !d.open) d.showModal();
    if ((!open || !sheet) && d.open) d.close();
    document.documentElement.style.overflow = open && sheet ? 'hidden' : '';
    return () => { document.documentElement.style.overflow = ''; };
  }, [open, sheet]);

  // Phone: every "#trial" button on the page (e.g. in the hero) opens the sheet instead of scrolling
  useEffect(() => {
    if (!sheet) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href="#trial"]');
      if (!a) return;
      e.preventDefault();
      opener.current = a as HTMLElement;
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [sheet]);

  const close = () => { setOpen(false); opener.current?.focus(); };

  const loadSlots = async () => {
    setSlots(null); setSlotsError(false);
    try {
      const r = await fetch('/api/slots', { cache: 'no-store' });
      if (!r.ok) throw new Error();
      const data = (await r.json()) as { slots: SlotRow[] };
      setSlots(data.slots);
      setSlotId((cur) => (data.slots.some((s) => s.id === cur) ? cur : null));
    } catch { setSlots([]); setSlotsError(true); }
  };

  const days = useMemo(() => {
    const map = new Map<string, SlotRow[]>();
    for (const s of slots ?? []) {
      const k = dayKey(s.starts_at);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return [...map.values()];
  }, [slots]);

  const questions: { key: QKey; label: string; options: string[]; column?: boolean }[] = [
    { key: 'who', label: t.qWho, options: t.oWho },
    { key: 'goal', label: t.qGoal, options: t.oGoal },
    { key: 'level', label: t.qLevel, options: t.oLevel, column: true },
    { key: 'hard', label: t.qHard, options: t.oHard },
    { key: 'fmt', label: t.qFmt, options: t.oFmt },
  ];
  const levelUnknown = ans.level === t.oLevel.length - 1;

  const checkContact = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = t.errName;
    if (!EMAIL_RE.test(email.trim())) e.email = t.errEmail;
    setErrors(e);
    if (e.name) { document.getElementById('pf-name')?.focus(); return false; }
    if (e.email) { document.getElementById('pf-email')?.focus(); return false; }
    return true;
  };

  // "Next" on the questionnaire: on phones walk through the small screens first
  const next1 = () => {
    if ((!sheet || sub === 0) && !checkContact()) return;
    if (sheet && sub < SUBSTEPS.length - 1) { setSub(sub + 1); return; }
    setStep(2);
  };

  const pickAnswer = (i: number) => {
    const next = [...testAnswers, i];
    setTestAnswers(next);
    if (next.length >= TEST.length) setTestState('done');
  };

  const toTime = () => { setStep(3); setErrors({}); loadSlots(); };

  const confirm = async () => {
    if (slotId === null) { setErrors({ form: t.errSlot }); return; }
    setSending(true); setErrors({});
    try {
      const r = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, email, contact, website, lang, slotId,
          answers: ans,
          testAnswers: testState === 'done' ? testAnswers : [],
          testSkipped: testState === 'skipped',
          startedAt: startedAt.current,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.status === 409) { setErrors({ form: t.errSlotTaken }); await loadSlots(); return; }
      if (!r.ok) { setErrors({ form: t.errGeneric }); return; }
      setBookedAt(data.slotStartsAt ?? slots?.find((s) => s.id === slotId)?.starts_at ?? null);
      setStep(4);
    } catch {
      setErrors({ form: t.errGeneric });
    } finally {
      setSending(false);
    }
  };

  const restart = () => {
    setStep(1); setSub(0); setAns(EMPTY); setTestAnswers([]); setTestState('run');
    setSlotId(null); setBookedAt(null); setErrors({}); startedAt.current = Date.now();
  };

  const correct = scoreTest(testAnswers);
  const testLevel = testState === 'skipped' ? t.skippedLevel : levelFor(correct);
  const qi = Math.min(testAnswers.length, TEST.length - 1);
  const cleanName = name.trim();

  // ---------- pieces shared by both layouts ----------
  const contactFields = (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pf-name" className="text-[15px] font-bold">{t.fName} <span aria-hidden="true" className="text-brand">*</span></label>
          <input id="pf-name" type="text" autoComplete="given-name" required maxLength={100} value={name}
            onChange={(e) => { setName(e.target.value); if (errors.name) setErrors((x) => ({ ...x, name: undefined })); }} aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'pf-name-err' : undefined} className={inputCls} />
          {errors.name && <p id="pf-name-err" className="m-0 text-sm font-semibold text-red-700">{errors.name}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pf-email" className="text-[15px] font-bold">{t.fEmail} <span aria-hidden="true" className="text-brand">*</span></label>
          <input id="pf-email" type="email" autoComplete="email" inputMode="email" required maxLength={200} value={email}
            onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors((x) => ({ ...x, email: undefined })); }} aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'pf-email-err' : undefined} className={inputCls} />
          {errors.email && <p id="pf-email-err" className="m-0 text-sm font-semibold text-red-700">{errors.email}</p>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pf-tg" className="text-[15px] font-bold">{t.fTg}</label>
          <input id="pf-tg" type="text" autoComplete="tel" maxLength={100} value={contact}
            onChange={(e) => setContact(e.target.value)} className={inputCls} />
        </div>
      </div>
      {/* Honeypot: hidden from people and screen readers, bots tend to fill it */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="pf-website">Website</label>
        <input id="pf-website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
    </>
  );

  const question = (q: (typeof questions)[number]) => (
    <fieldset key={q.key} className="m-0 flex flex-col gap-2.5 border-0 p-0">
      <legend className="mb-2.5 p-0 text-base font-bold">{q.label}</legend>
      <div className={q.column || sheet ? 'flex flex-col items-stretch gap-2' : 'flex flex-wrap gap-2'}>
        {q.options.map((o, i) => (
          <label key={i} className="relative cursor-pointer">
            <input type="radio" name={`pf-${q.key}`} value={i} checked={ans[q.key] === i}
              onChange={() => setAns((a) => ({ ...a, [q.key]: i }))} className="peer sr-only" />
            <span className={`${sheet ? 'flex w-full rounded-2xl' : 'inline-flex rounded-full'} min-h-11 items-center border-2 border-input-line bg-white px-4 py-2 text-left text-[15px] font-semibold text-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#F2B84B] hover:border-brand`}>
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
  const unknownHint = levelUnknown && (
    <p role="status" className="m-0 rounded-[14px] bg-chip px-4 py-3 text-[15px] text-chip-ink">{t.unknownHint}</p>
  );
  const telegramBtn = (
    <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-brand-dark hover:text-white">
      <SendIcon size={18} />{t.quickBtn}
    </a>
  );

  // Body + action buttons for the current step
  let body: ReactNode = null;
  let actions: ReactNode = null;
  if (step === 1) {
    if (!sheet) {
      body = <>{contactFields}{questions.map(question)}{unknownHint}</>;
    } else if (sub === 0) {
      body = contactFields;
    } else {
      body = <>{questions.filter((q) => SUBSTEPS[sub].includes(q.key)).map(question)}{sub === 2 && unknownHint}</>;
    }
    actions = (
      <div className={`flex gap-3 ${sheet && sub > 0 ? 'justify-between' : 'justify-end'}`}>
        {sheet && sub > 0 && <button type="button" onClick={() => setSub(sub - 1)} className={btnGhost}>{t.back}</button>}
        <button type="submit" className={`${btnPrimary} ${sheet ? 'flex-1' : ''}`}>{t.next}</button>
      </div>
    );
  } else if (step === 2 && testState === 'run') {
    body = (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-[15px] font-bold text-brand" aria-live="polite">{t.qWord} {qi + 1} / {TEST.length}</p>
          <button type="button" onClick={() => setTestState('skipped')}
            className="min-h-11 cursor-pointer rounded-full border-2 border-input-line bg-white px-[18px] text-sm font-bold text-brand hover:border-brand">
            {t.skip}
          </button>
        </div>
        <p className="m-0 text-sm text-subtle">{t.testIntro}</p>
        <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
          <legend lang="en" className="mb-2.5 p-0 text-[22px] font-bold leading-[1.4]">{TEST[qi].q}</legend>
          {TEST[qi].o.map((label, i) => (
            <button key={`${qi}-${i}`} type="button" lang="en" onClick={() => pickAnswer(i)}
              className="min-h-[52px] cursor-pointer rounded-2xl border-2 border-input-line bg-white px-5 text-left text-[17px] font-semibold text-ink hover:border-brand">
              {label}
            </button>
          ))}
        </fieldset>
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        <p className="m-0 text-[15px] font-bold text-brand">{t.resultLabel}</p>
        <p className="m-0 font-display text-[40px] font-bold text-navy">{testLevel}</p>
        <p className="m-0 text-base leading-[1.6] text-muted">{t.resultNote}</p>
      </>
    );
    actions = (
      <div className="flex justify-end">
        <button type="button" onClick={toTime} className={`${btnPrimary} ${sheet ? 'flex-1' : ''}`}>{t.chooseTime}</button>
      </div>
    );
  } else if (step === 3) {
    body = (
      <>
        <p className="m-0 text-base font-bold">{t.timeTitle}</p>
        {slots === null && <p className="m-0 text-subtle" role="status">…</p>}
        {slots !== null && slots.length === 0 && (
          <div className="flex flex-col items-start gap-3 rounded-[14px] bg-chip px-4 py-4 text-chip-ink">
            <p className="m-0 text-[15px] font-semibold">{slotsError ? t.errGeneric : t.noSlots}</p>
            {telegramBtn}
          </div>
        )}
        {days.length > 0 && (
          <div className={sheet ? 'flex flex-col gap-5' : 'grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5'}>
            {days.map((d) => (
              <div key={d[0].id} role="group" aria-label={dayLabel(d[0].starts_at, lang)} className="flex flex-col gap-2">
                <p className="m-0 text-[15px] font-bold text-muted">{dayLabel(d[0].starts_at, lang)}</p>
                <div className={sheet ? 'grid grid-cols-3 gap-2' : 'flex flex-col gap-2'}>
                  {d.map((s) => (
                    <button key={s.id} type="button" onClick={() => { setSlotId(s.id); setErrors({}); }} aria-pressed={slotId === s.id}
                      className={`min-h-11 cursor-pointer rounded-xl border-2 text-[15px] ${slotId === s.id ? 'border-brand bg-brand font-bold text-white' : 'border-input-line bg-white font-semibold text-ink hover:border-brand'}`}>
                      {timeLabel(s.starts_at, lang)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
        {errors.form && <p role="alert" className="m-0 rounded-[14px] bg-red-50 px-4 py-3 text-[15px] font-semibold text-red-800">{errors.form}</p>}
      </>
    );
    actions = (
      <div className="flex justify-between gap-3">
        <button type="button" onClick={() => { setStep(1); setSub(0); setErrors({}); }} className={btnGhost}>{t.back}</button>
        {days.length > 0 && (
          <button type="button" onClick={confirm} disabled={slotId === null || sending} className={`${btnPrimary} ${sheet ? 'flex-1' : ''}`}>
            {sending ? t.sending : t.confirm}
          </button>
        )}
      </div>
    );
  } else {
    body = (
      <div role="status" className="flex flex-col gap-[22px]">
        <p className="m-0 font-display text-[30px] font-bold text-navy">{cleanName ? `${t.doneHi}, ${cleanName}!` : t.doneTitleNoName}</p>
        <p className="m-0 text-[17px] leading-[1.6] text-muted">{t.doneText1}{bookedAt ? slotLabel(bookedAt, lang) : ''}{t.doneText2}</p>
      </div>
    );
    actions = (
      <div className="flex flex-wrap gap-3">
        {sheet && <button type="button" onClick={close} className={`${btnPrimary} flex-1`}>{t.closeLabel}</button>}
        <button type="button" onClick={restart} className="min-h-12 cursor-pointer rounded-full border-2 border-input-line bg-white px-[22px] text-[15px] font-bold text-brand hover:border-brand">
          {t.restart}
        </button>
      </div>
    );
  }

  const onSubmit = (e: React.FormEvent) => { e.preventDefault(); if (step === 1) next1(); };
  const stepper = (
    <ol aria-label={t.bStepsLabel} className={`m-0 flex list-none gap-2 p-0 ${sheet ? 'no-scrollbar overflow-x-auto' : 'flex-wrap'}`}>
      {t.stepNames.map((label, i) => (
        <li key={i} aria-current={i + 1 === step ? 'step' : undefined}
          className={`flex-none whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold ${i + 1 === step ? 'bg-brand text-white' : 'bg-chip text-chip-ink'}`}>
          {label}{sheet && i === 0 && step === 1 ? ` · ${sub + 1}/${SUBSTEPS.length}` : ''}
        </li>
      ))}
    </ol>
  );

  return (
    <section id="trial" aria-labelledby="trial-title" className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-[880px] flex-col gap-6 px-4 py-16 sm:px-6 md:py-20">
        <div className="flex flex-col gap-2.5">
          <h2 id="trial-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.bTitle}</h2>
          <p className="m-0 text-[17px] leading-[1.6] text-muted">{t.bSub}</p>
        </div>

        {/* Phone: one big button opens the full-screen questionnaire */}
        {sheet && (
          <button type="button" onClick={(e) => { opener.current = e.currentTarget; setOpen(true); }}
            className="inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 bg-brand px-6 text-base font-bold text-white hover:bg-brand-dark">
            <SendIcon />{step === 4 ? t.doneTitleNoName : t.ctaTrial}
          </button>
        )}

        <div className="flex flex-wrap items-center gap-3 rounded-[18px] bg-chip px-5 py-4">
          <p className="m-0 flex-[1_1_260px] text-base font-semibold text-navy">{t.quickText}</p>
          {telegramBtn}
        </div>

        {!sheet && (
          <>
            {stepper}
            <form noValidate onSubmit={onSubmit}>
              <div ref={panel} tabIndex={-1} className="flex flex-col gap-[22px] rounded-[28px] border border-card-line bg-page p-5 outline-none sm:p-8">
                {body}
                {actions}
              </div>
            </form>
          </>
        )}
      </div>

      {/* Phone: full-screen sheet */}
      <dialog ref={dialog} aria-labelledby="trial-sheet-title" onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-page p-0 text-ink backdrop:bg-black/40">
        {sheet && open && (
          <form noValidate onSubmit={onSubmit} className="flex h-full flex-col">
            <div className="flex flex-none flex-col gap-3 border-b border-line bg-white px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]">
              <div className="flex items-center justify-between gap-3">
                <p id="trial-sheet-title" className="m-0 font-display text-lg font-bold leading-tight">{t.bTitle}</p>
                <button type="button" onClick={close} aria-label={t.closeLabel}
                  className="flex h-11 w-11 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-chip text-chip-ink">
                  <CloseIcon size={22} />
                </button>
              </div>
              {stepper}
            </div>
            <div ref={panel} tabIndex={-1} className="flex flex-1 flex-col gap-[22px] overflow-y-auto overscroll-contain px-4 py-5 outline-none">
              {body}
            </div>
            {actions && (
              <div className="flex-none border-t border-line bg-white px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">{actions}</div>
            )}
          </form>
        )}
      </dialog>
    </section>
  );
}
