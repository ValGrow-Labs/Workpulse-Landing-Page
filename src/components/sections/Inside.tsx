'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PoseMark from '../PoseMark';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

const EASE = [0.16, 1, 0.3, 1] as const;

/** The five layers of the core, bottom to top: the real path an hour takes through WorkPulse. */
const LAYERS = [
  {
    name: 'The app on each computer',
    body: 'Every 5 seconds it notes which app and window are in front. If the keyboard and mouse go quiet for 10 minutes, it stops counting.',
    tag: 'Every 5 seconds',
  },
  {
    name: 'Blocks of work',
    body: 'Time spent on the same window becomes one block of work. Blocks are kept on the computer first, so nothing is lost if the internet drops.',
    tag: 'Kept on the computer first',
  },
  {
    name: 'Safe upload',
    body: 'Blocks of work go to your company’s own WorkPulse server over an encrypted connection.',
    tag: 'Encrypted, to your own server',
  },
  {
    name: 'Sorting',
    body: 'Simple rules, always in the same order. The first one that fits names the project, so the same file always lands in the same place.',
    tag: 'The first rule that fits',
  },
  {
    name: 'Timesheet',
    body: 'Hours fill in the week as people work. Every Monday morning last week’s timesheet sends itself, and a manager approves it or sends it back.',
    tag: 'Sends itself every Monday',
  },
];

const MARKS = [0.06, 0.2, 0.36, 0.52, 0.68, 0.84];

/**
 * Under the hood: the section holds still while the core comes apart into its five layers, one highlighted at a
 * time. The text follows the same scroll position as the object.
 */
export default function Inside() {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: () => {
        const r = el.getBoundingClientRect();
        const f = (window.innerHeight * 0.5 - r.top) / r.height;
        let s = -1;
        for (let i = 0; i < MARKS.length - 1; i++) if (f >= (MARKS[i] + MARKS[i + 1]) / 2) s = i;
        setStep((cur) => (cur === s ? cur : s));
      },
    });
    return () => st.kill();
  }, []);

  const active = step >= 0 ? LAYERS[step] : null;

  return (
    <section ref={root} id="inside" aria-labelledby="inside-title" className="relative h-[600vh]">
      <SceneMark look="cobalt" />
      {MARKS.map((m, i) => (
        <PoseMark key={m} name={`inside-${i}`} at={m} />
      ))}
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div className="mx-auto flex h-full max-w-page flex-col justify-end px-5 pb-10 sm:px-8 land:justify-center land:pb-0">
          <div className="max-w-[30rem]">
            <p className="text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-gold-ink">Under the hood</p>
            <h2 id="inside-title" className="wide mt-4 text-balance text-[clamp(2.2rem,4.6vw,4.4rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
              Five layers. One job.
            </h2>

            <ol className="mt-8 hidden space-y-1 land:block">
              {LAYERS.map((l, i) => (
                <li key={l.name} className="flex items-center gap-3">
                  <span
                    className={`narrow tabular w-5 font-mono text-[0.8rem] transition-colors duration-500 ${i === step ? 'text-gold-ink' : 'text-muted/70'}`}
                  >
                    {i + 1}
                  </span>
                  <span
                    className={`semiwide text-[1.05rem] font-bold tracking-[-0.01em] transition-[color,transform] duration-500 ease-silk ${
                      i === step ? 'translate-x-1 text-ink' : 'text-ink/35'
                    }`}
                  >
                    {l.name}
                  </span>
                </li>
              ))}
            </ol>

            <div className="relative mt-6 min-h-[9.5rem] land:mt-8" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -12, filter: 'blur(6px)' }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  {active ? (
                    <>
                      <p className="semiwide text-[1.15rem] font-bold text-ink land:hidden">{active.name}</p>
                      <p className="mt-1 text-pretty text-[1.05rem] text-muted land:mt-0 land:text-[1.1rem]">{active.body}</p>
                      <p className="semiwide mt-4 text-[0.95rem] font-semibold text-gold-ink land:hidden">{active.tag}</p>
                    </>
                  ) : (
                    <p className="text-pretty text-[1.1rem] text-muted">
                      Everything WorkPulse does happens in five layers, from the computer on the desk to the approved timesheet.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* The layer's rule of thumb, set large in the corner. */}
        <div aria-hidden="true" className="absolute bottom-12 right-8 hidden text-right land:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={step}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="semiwide text-[clamp(1.3rem,2vw,2.1rem)] font-semibold tracking-[-0.02em] text-ink/80"
            >
              {active ? active.tag : ' '}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
