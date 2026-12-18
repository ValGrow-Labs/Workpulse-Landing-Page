'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import PillButton from './PillButton';
import KineticText from './KineticText';
import PlayInView from './PlayInView';
import TimeOnPage from './TimeOnPage';
import Reveal from './Reveal';
import { MESSAGE_MAX, demoEmailText, industryOptions, parseDemoRequest, type DemoRequest } from '@/lib/demo-request';
import { site, teamSizes } from '@/lib/site';
import SceneMark from '@/components/SceneMark';

const EASE = [0.16, 1, 0.3, 1] as const;

type FieldErrors = Partial<Record<keyof DemoRequest, string>>;
type State =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'sent'; email: string }
  | { kind: 'mailto'; email: string }
  | { kind: 'error'; message: string };

/** What a visitor can expect after pressing the button: a real sequence, so it is numbered. */
const NEXT = [
  { title: 'A short call', body: 'We show WorkPulse on examples from your kind of work, and what it costs for a team your size.' },
  { title: 'A pilot on a few computers', body: 'Your project list goes in, and you see real hours land on real projects.' },
  { title: 'Every computer, in minutes', body: 'Installing takes a couple of minutes per computer, on Windows, macOS or Linux. After that it updates itself.' },
];

const inputCls =
  'mt-2 block w-full rounded-2xl bg-mist px-4 py-3.5 text-ink placeholder:text-muted/80 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.16)] transition-[box-shadow,background-color] duration-500 ease-silk hover:shadow-[inset_0_0_0_1px_rgba(244,238,226,0.35)] focus:bg-white/[0.12] focus:outline-none focus:shadow-[inset_0_0_0_1.5px_#E2B64E,0_0_0_4px_rgba(226,182,78,0.25)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_#B8502E]';

function Field({
  label,
  name,
  error,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-[0.88rem] font-medium text-ink">
        {label}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden text-[0.82rem] text-clay"
          >
            <span className="block pt-1.5">{error}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The success mark: one beat of the trace that settles into a tick. */
function SentMark() {
  const reduce = useReducedMotion();
  return (
    <svg viewBox="0 0 120 60" className="h-16 w-32" aria-hidden="true">
      <motion.path
        d="M4 34h28l6-14 8 26 7-18 4 6h12l9 9 18-24"
        fill="none"
        stroke="#CF9424"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.3, ease: EASE }}
      />
    </svg>
  );
}

export default function DemoSection() {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state.kind === 'sending') return;
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    const parsed = parseDemoRequest(body);
    if ('errors' in parsed) {
      setErrors(parsed.errors);
      const first = Object.keys(parsed.errors)[0];
      document.getElementById(first)?.focus();
      return;
    }
    setErrors({});
    setState({ kind: 'sending' });
    try {
      const res = await fetch('/api/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        setState({ kind: 'sent', email: parsed.request.email });
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };
      if (res.status === 400 && data.fields) {
        setErrors(data.fields);
        setState({ kind: 'idle' });
        return;
      }
      // 404/405: a static host with no /api/demo behind it.
      const noBackend = res.status === 404 || res.status === 405;
      if ((noBackend || data.error === 'not_configured' || data.error === 'send_failed') && site.demoEmail) {
        // The site can't send email itself: hand the request to the visitor's email app instead.
        const subject = encodeURIComponent(`Demo request: ${parsed.request.company}`);
        const text = encodeURIComponent(demoEmailText(parsed.request));
        window.location.href = `mailto:${site.demoEmail}?subject=${subject}&body=${text}`;
        setState({ kind: 'mailto', email: site.demoEmail });
        return;
      }
      setState({
        kind: 'error',
        message:
          res.status === 429
            ? 'Too many requests from this connection. Try again in a few minutes.'
            : site.demoEmail
              ? `The request didn't go through. Try again, or email us at ${site.demoEmail}.`
              : "The request didn't go through. Try again in a moment.",
      });
    } catch {
      setState({ kind: 'error', message: "Couldn't reach the server. Check your connection and try again." });
    }
  }

  const done = state.kind === 'sent' || state.kind === 'mailto';

  return (
    <section id="demo" className="relative z-10 pb-28 pt-28 sm:pb-36 sm:pt-40">
      <SceneMark look="gold" />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <TimeOnPage />
        <PlayInView className="mt-10">
          <h2
            aria-label="See it on your own kind of work."
            className="text-[clamp(2.8rem,8.6vw,9.4rem)] font-extrabold leading-[0.88] tracking-[-0.055em] t-ink"
          >
            <KineticText lines={['See it on your', 'own kind of work.']} stagger={0.02} />
          </h2>
        </PlayInView>
      </div>
      <div className="relative mx-auto mt-16 grid max-w-page gap-14 px-5 sm:mt-24 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <Reveal>
          <p className="max-w-[30rem] text-pretty text-[1.1rem] t-muted">
            A short call with the people who build WorkPulse. Bring a project list, or a few file and folder names, and
            we&apos;ll show you where the hours would land.
          </p>
          <h3 className="mt-12 text-[0.95rem] font-semibold t-ink">What happens next</h3>
          <ol className="mt-5 space-y-6">
            {NEXT.map((n, i) => (
              <li key={n.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4">
                <span className="narrow tabular flex h-9 w-9 items-center justify-center rounded-full bg-night text-[0.95rem] font-bold text-gold">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold t-ink">{n.title}</p>
                  <p className="mt-1 text-pretty t-muted">{n.body}</p>
                </div>
              </li>
            ))}
          </ol>
          {site.demoEmail && (
            <p className="mt-10 t-muted">
              Prefer email?{' '}
              <a className="t-ink underline decoration-night/40 underline-offset-4 hover:decoration-gold" href={`mailto:${site.demoEmail}`}>
                {site.demoEmail}
              </a>
            </p>
          )}
        </Reveal>

        <Reveal delay={0.1}>
        <div className="bezel">
        <div className="bezel-core relative p-6 sm:p-10" style={{ background: '#14213D' }}>
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="flex min-h-[28rem] flex-col items-start justify-center"
                role="status"
              >
                <SentMark />
                <h3 className="wide mt-6 text-[2rem] font-bold tracking-[-0.03em] text-ink">
                  {state.kind === 'sent' ? 'Request sent' : 'Almost there'}
                </h3>
                <p className="mt-3 max-w-[30rem] text-pretty text-muted">
                  {state.kind === 'sent'
                    ? `We'll email ${state.email} to find a time that suits you.`
                    : `Your email app has opened with the request to ${state.email}. Press send and we'll reply to find a time.`}
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={submit}
                noValidate
                exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
                className="grid grid-cols-1 gap-5 sm:grid-cols-2"
              >
                <Field label="Your name" name="name" error={errors.name}>
                  <input id="name" name="name" autoComplete="name" className={inputCls} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} />
                </Field>
                <Field label="Work email" name="email" error={errors.email}>
                  <input id="email" name="email" type="email" autoComplete="email" inputMode="email" className={inputCls} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} />
                </Field>
                <Field label="Company" name="company" error={errors.company}>
                  <input id="company" name="company" autoComplete="organization" className={inputCls} aria-invalid={!!errors.company} aria-describedby={errors.company ? 'company-error' : undefined} />
                </Field>
                <Field label="Team size" name="size" error={errors.size}>
                  <select id="size" name="size" defaultValue="" className={`${inputCls} appearance-none`} aria-invalid={!!errors.size} aria-describedby={errors.size ? 'size-error' : undefined}>
                    <option value="" disabled>
                      Choose
                    </option>
                    {teamSizes.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Industry" name="industry" error={errors.industry}>
                    <select id="industry" name="industry" defaultValue="" className={`${inputCls} appearance-none`} aria-invalid={!!errors.industry} aria-describedby={errors.industry ? 'industry-error' : undefined}>
                      <option value="" disabled>
                        Choose
                      </option>
                      {industryOptions.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field label="Anything we should know? (optional)" name="message">
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      maxLength={MESSAGE_MAX}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How your projects are named, how many computers, what you use today"
                      className={`${inputCls} resize-y`}
                    />
                  </Field>
                </div>
                {/* Left empty by people; bots fill it in. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label htmlFor="website">Website</label>
                  <input id="website" name="website" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[0.82rem] text-muted">We only use these details to arrange your demo.</p>
                  <PillButton type="submit" disabled={state.kind === 'sending'} className="w-full sm:w-auto">
                    {state.kind === 'sending' ? 'Sending…' : 'Book a demo'}
                  </PillButton>
                </div>
                <AnimatePresence>
                  {state.kind === 'error' && (
                    <motion.p
                      role="alert"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl bg-clay/10 px-4 py-3 text-[0.92rem] text-clay ring-1 ring-inset ring-clay/30 sm:col-span-2"
                    >
                      {state.message}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
