'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Content, Lang } from '@/lib/content';
import { TEST, levelFor, scoreTest } from '@/lib/level-test';
import { dayKey, dayLabel, slotLabel, timeLabel } from '@/lib/format';
import { LINKS } from '@/lib/site';
import { SendIcon } from './icons';

type QKey = 'who' | 'goal' | 'level' | 'hard' | 'fmt';
type SlotRow = { id: number; starts_at: string };
type TestState = 'run' | 'done' | 'skipped';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EMPTY = { who: -1, goal: -1, level: -1, hard: -1, fmt: -1 } as Record<QKey, number>;

const btnPrimary = 'min-h-[52px] cursor-pointer rounded-full border-0 bg-brand px-7 text-base font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-dot';
const btnGhost = 'min-h-[52px] cursor-pointer rounded-full border-2 border-input-line bg-white px-6 text-base font-bold text-brand hover:border-brand';
const inputCls = 'min-h-12 rounded-[14px] border border-input-line bg-white px-3.5 text-base outline-none focus:border-brand aria-[invalid=true]:border-red-600';

export default function Booking({ t, lang }: { t: Content; lang: Lang }) {
  const [step, setStep] = useState(1);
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
  const firstRender = useRef(true);

  useEffect(() => { startedAt.current = Date.now(); }, []);

  // Move keyboard / screen-reader focus to the new step
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    panel.current?.focus();
  }, [step, testState]);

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

  const toTest = () => {
    const e: typeof errors = {};
    if (!name.trim()) e.name = t.errName;
    if (!EMAIL_RE.test(email.trim())) e.email = t.errEmail;
    setErrors(e);
    if (e.name) { document.getElementById('pf-name')?.focus(); return; }
    if (e.email) { document.getElementById('pf-email')?.focus(); return; }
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
    setStep(1); setAns(EMPTY); setTestAnswers([]); setTestState('run');
    setSlotId(null); setBookedAt(null); setErrors({}); startedAt.current = Date.now();
  };

  const correct = scoreTest(testAnswers);
  const testLevel = testState === 'skipped' ? t.skippedLevel : levelFor(correct);
  const qi = Math.min(testAnswers.length, TEST.length - 1);
  const cleanName = name.trim();

  return (
    <section id="trial" aria-labelledby="trial-title" className="border-y border-line bg-white">
      <div className="mx-auto flex max-w-[880px] flex-col gap-6 px-4 py-16 sm:px-6 md:py-20">
        <div className="flex flex-col gap-2.5">
          <h2 id="trial-title" className="m-0 font-display text-[30px] font-bold sm:text-4xl">{t.bTitle}</h2>
          <p className="m-0 text-[17px] leading-[1.6] text-muted">{t.bSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-[18px] bg-chip px-5 py-4">
          <p className="m-0 flex-[1_1_260px] text-base font-semibold text-navy">{t.quickText}</p>
          <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-brand-dark hover:text-white">
            <SendIcon size={18} />
            {t.quickBtn}
          </a>
        </div>

        <ol aria-label={t.bStepsLabel} className="m-0 flex list-none flex-wrap gap-2 p-0">
          {t.stepNames.map((label, i) => (
            <li key={i} aria-current={i + 1 === step ? 'step' : undefined}
              className={`rounded-full px-3.5 py-2 text-sm font-bold ${i + 1 === step ? 'bg-brand text-white' : 'bg-chip text-chip-ink'}`}>
              {label}
            </li>
          ))}
        </ol>

        <div ref={panel} tabIndex={-1} className="flex flex-col gap-[22px] rounded-[28px] border border-card-line bg-page p-5 outline-none sm:p-8">
          {step === 1 && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); toTest(); }} className="flex flex-col gap-[22px]">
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

              {questions.map((q) => (
                <fieldset key={q.key} className="m-0 flex flex-col gap-2.5 border-0 p-0">
                  <legend className="mb-2.5 p-0 text-base font-bold">{q.label}</legend>
                  <div className={q.column ? 'flex flex-col items-start gap-2' : 'flex flex-wrap gap-2'}>
                    {q.options.map((o, i) => (
                      <label key={i} className="relative cursor-pointer">
                        <input type="radio" name={`pf-${q.key}`} value={i} checked={ans[q.key] === i}
                          onChange={() => setAns((a) => ({ ...a, [q.key]: i }))} className="peer sr-only" />
                        <span className="inline-flex min-h-11 items-center rounded-full border-2 border-input-line bg-white px-4 py-2 text-left text-[15px] font-semibold text-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#F2B84B] hover:border-brand">
                          {o}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}

              {levelUnknown && (
                <p role="status" className="m-0 rounded-[14px] bg-chip px-4 py-3 text-[15px] text-chip-ink">{t.unknownHint}</p>
              )}
              <div className="flex justify-end">
                <button type="submit" className={btnPrimary}>{t.next}</button>
              </div>
            </form>
          )}

          {step === 2 && testState === 'run' && (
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
          )}

          {step === 2 && testState !== 'run' && (
            <>
              <p className="m-0 text-[15px] font-bold text-brand">{t.resultLabel}</p>
              <p className="m-0 font-display text-[40px] font-bold text-navy">{testLevel}</p>
              <p className="m-0 text-base leading-[1.6] text-muted">{t.resultNote}</p>
              <div className="flex justify-end">
                <button type="button" onClick={toTime} className={btnPrimary}>{t.chooseTime}</button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <p className="m-0 text-base font-bold">{t.timeTitle}</p>
              {slots === null && <p className="m-0 text-subtle" role="status">…</p>}
              {slots !== null && slots.length === 0 && (
                <div className="flex flex-col items-start gap-3 rounded-[14px] bg-chip px-4 py-4 text-chip-ink">
                  <p className="m-0 text-[15px] font-semibold">{slotsError ? t.errGeneric : t.noSlots}</p>
                  <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-brand px-[22px] text-[15px] font-bold text-white no-underline hover:bg-brand-dark hover:text-white">
                    <SendIcon size={18} />{t.quickBtn}
                  </a>
                </div>
              )}
              {days.length > 0 && (
                <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3.5">
                  {days.map((d) => (
                    <div key={d[0].id} role="group" aria-label={dayLabel(d[0].starts_at, lang)} className="flex flex-col gap-2">
                      <p className="m-0 text-[15px] font-bold text-muted">{dayLabel(d[0].starts_at, lang)}</p>
                      {d.map((s) => (
                        <button key={s.id} type="button" onClick={() => { setSlotId(s.id); setErrors({}); }} aria-pressed={slotId === s.id}
                          className={`min-h-11 cursor-pointer rounded-xl border-2 text-[15px] ${slotId === s.id ? 'border-brand bg-brand font-bold text-white' : 'border-input-line bg-white font-semibold text-ink hover:border-brand'}`}>
                          {timeLabel(s.starts_at, lang)}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
              {errors.form && <p role="alert" className="m-0 rounded-[14px] bg-red-50 px-4 py-3 text-[15px] font-semibold text-red-800">{errors.form}</p>}
              <div className="flex flex-wrap justify-between gap-3">
                <button type="button" onClick={() => { setStep(1); setErrors({}); }} className={btnGhost}>{t.back}</button>
                {days.length > 0 && (
                  <button type="button" onClick={confirm} disabled={slotId === null || sending} className={btnPrimary}>
                    {sending ? t.sending : t.confirm}
                  </button>
                )}
              </div>
            </>
          )}

          {step === 4 && (
            <div role="status" className="flex flex-col gap-[22px]">
              <p className="m-0 font-display text-[30px] font-bold text-navy">{cleanName ? `${t.doneHi}, ${cleanName}!` : t.doneTitleNoName}</p>
              <p className="m-0 text-[17px] leading-[1.6] text-muted">{t.doneText1}{bookedAt ? slotLabel(bookedAt, lang) : ''}{t.doneText2}</p>
              <div className="flex">
                <button type="button" onClick={restart} className="min-h-12 cursor-pointer rounded-full border-2 border-input-line bg-white px-[22px] text-[15px] font-bold text-brand hover:border-brand">
                  {t.restart}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
