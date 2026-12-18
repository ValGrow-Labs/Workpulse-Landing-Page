'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowsClockwise, Buildings, CheckSquareOffset, Database, Desktop, FileXls, ListChecks, Tag, UploadSimple } from '@phosphor-icons/react';
import PoseMark from '../PoseMark';
import Reveal from '../Reveal';
import { chipBus } from '@/lib/chip-bus';
import SceneMark from '@/components/SceneMark';

const EASE = [0.16, 1, 0.3, 1] as const;

const TIERS = [
  {
    tab: 'Pilot',
    title: 'A few computers first',
    body: 'Your project list goes in, the rules are set up with you, and you watch real hours land on real projects.',
    facts: [
      { icon: UploadSimple, text: 'Your project list imported' },
      { icon: ListChecks, text: 'Rules and client names set up with you' },
      { icon: Desktop, text: 'A couple of minutes to install per computer' },
    ],
  },
  {
    tab: 'One office',
    title: 'Every computer in one office',
    body: 'Timesheets submit themselves each Monday, managers approve them, and email and admin time gets its own categories.',
    facts: [
      { icon: CheckSquareOffset, text: 'Weekly approvals by managers' },
      { icon: Tag, text: 'Categories for email and admin time' },
      { icon: FileXls, text: 'Excel and PDF exports' },
    ],
  },
  {
    tab: 'Every branch',
    title: 'The whole company',
    body: 'Your company gets its own copy of WorkPulse, on its own address, with every computer in the company on it.',
    facts: [
      { icon: Database, text: 'Your own server and database' },
      { icon: ArrowsClockwise, text: 'The desktop app updates itself' },
      { icon: Buildings, text: 'Built for large teams' },
    ],
  },
] as const;

/** How a rollout grows: the core multiplies on the stage as the tabs change (1, 3, then 9 PCs). */
export default function Rollout() {
  const [tier, setTier] = useState<0 | 1 | 2>(0);
  useEffect(() => {
    chipBus.tier = tier;
  }, [tier]);
  useEffect(() => () => void (chipBus.tier = 0), []);
  const t = TIERS[tier];

  return (
    <section id="rollout" aria-labelledby="rollout-title" className="relative py-28 sm:py-40">
      <SceneMark look="aura" />
      <PoseMark name="gone" at={0} />
      <PoseMark name="gone" at={1} />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <Reveal>
          <h2 id="rollout-title" className="wide text-balance text-center text-[clamp(2.8rem,7vw,7.4rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.05em] text-ink glow-text">
            Start small. Then every computer.
          </h2>
        </Reveal>

        <div role="tablist" aria-label="Rollout stage" className="mx-auto mt-10 flex w-fit gap-1 rounded-full bg-mist p-1.5 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.1)]">
          {TIERS.map((x, i) => (
            <button
              key={x.tab}
              type="button"
              role="tab"
              id={`tier-tab-${i}`}
              aria-selected={tier === i}
              aria-controls="tier-panel"
              onClick={() => setTier(i as 0 | 1 | 2)}
              className={`relative rounded-full px-4 py-2 text-[0.92rem] font-semibold transition-colors duration-500 sm:px-5 ${tier === i ? 'text-night' : 'text-muted hover:text-ink'}`}
            >
              {tier === i && (
                <motion.span
                  layoutId="tier-pill"
                  className="absolute inset-0 rounded-full bg-gold shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_0_1px_rgba(176,124,24,0.35)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative">{x.tab}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid items-center gap-8 land:mt-0 land:grid-cols-[minmax(0,1fr)_minmax(0,30rem)_minmax(0,1fr)]">
          {/* The cores sit here, on the stage. */}
          <div className="relative h-[46dvh] land:order-2 land:h-[64dvh]">
            <PoseMark name="rollout" at={0.5} />
          </div>
          <div id="tier-panel" role="tabpanel" aria-labelledby={`tier-tab-${tier}`} className="land:order-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={tier} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>
                <h3 className="semiwide text-[1.6rem] font-extrabold tracking-[-0.025em] text-ink">{t.title}</h3>
                <p className="mt-3 max-w-[26rem] text-pretty text-[1.05rem] text-muted">{t.body}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="land:order-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.ul key={tier} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE, delay: 0.05 }} className="space-y-4">
                {t.facts.map((f) => {
                  const Icon = f.icon;
                  return (
                    <li key={f.text} className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-gold-ink shadow-[inset_0_0_0_1px_rgba(207,148,36,0.3)]">
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <span className="text-[1rem] font-medium text-ink">{f.text}</span>
                    </li>
                  );
                })}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
