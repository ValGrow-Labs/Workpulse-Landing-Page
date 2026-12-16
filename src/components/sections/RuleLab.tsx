'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  FilePdf,
  FolderOpen,
  MicrosoftExcelLogo,
  MicrosoftOutlookLogo,
  MicrosoftPowerpointLogo,
  MicrosoftTeamsLogo,
} from '@phosphor-icons/react';
import Reveal from '../Reveal';
import { PROJECTS, RULES } from '@/lib/rules';
import SceneMark from '@/components/SceneMark';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Made-up windows, each placed by a different rule. `detail` says, in plain words, what the rule saw. */
const WINDOWS = [
  { icon: MicrosoftTeamsLogo, app: 'Teams', title: 'Veron weekly review | Microsoft Teams', rule: 0, detail: 'The meeting is called “Veron weekly review”', project: PROJECTS.VRN },
  { icon: MicrosoftExcelLogo, app: 'Excel', title: 'Q3 figures.xlsx - Excel', folder: 'Clients › Halden › Figures', rule: 1, detail: 'It is saved in the Halden folder', project: PROJECTS.HAL },
  { icon: MicrosoftPowerpointLogo, app: 'PowerPoint', title: 'Kestrel Tower pitch.pptx - PowerPoint', folder: 'Documents › Drafts', rule: 2, detail: 'The file name says Kestrel Tower', project: PROJECTS.KTW },
  { icon: FilePdf, app: 'PDF', title: 'Signed letter from Veron.pdf - Acrobat', folder: 'Downloads', rule: 3, detail: 'Veron is one of your clients', project: PROJECTS.VRN },
  { icon: FolderOpen, app: 'File Explorer', title: 'Site photos - File Explorer', folder: 'Shared › Site photos', rule: 4, detail: 'Your team used this folder for Kestrel Tower', project: PROJECTS.KTW },
  { icon: MicrosoftOutlookLogo, app: 'Outlook', title: 'Inbox - Outlook', rule: 5, detail: 'Outlook counts as Email & admin', project: PROJECTS.ADMIN },
] as const;

/**
 * Try the rules: pick a window and watch the server check the rules from the top, stopping at the first match.
 */
export default function RuleLab() {
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(panel, { amount: 0.4, once: true });
  const reduce = useReducedMotion();
  const [pick, setPick] = useState(1);
  const [checked, setChecked] = useState(-1);
  const w = WINDOWS[pick];
  const done = checked >= w.rule;

  // Walk down the rules, one at a time, until the matching one.
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setChecked(w.rule);
      return;
    }
    setChecked(-1);
    let i = -1;
    const t = window.setInterval(() => {
      i += 1;
      setChecked(i);
      if (i >= w.rule) window.clearInterval(t);
    }, 230);
    return () => window.clearInterval(t);
  }, [pick, inView, reduce, w.rule]);

  return (
    <section aria-labelledby="lab-title" className="relative py-28 sm:py-40">
      <SceneMark look="capture" />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <Reveal>
          <h2 id="lab-title" className="wide max-w-[16ch] text-balance text-[clamp(2.4rem,5vw,4.8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
            Try the rules.
          </h2>
          <p className="mt-6 max-w-[36rem] text-pretty text-[1.1rem] text-muted">
            Pick a window. WorkPulse goes down the rules from the top and stops at the first one that fits.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-10">
          <Reveal>
            <div role="radiogroup" aria-label="Example windows" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {WINDOWS.map((win, i) => {
                const Icon = win.icon;
                const on = i === pick;
                return (
                  <button
                    key={win.title}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPick(i)}
                    className={`group flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-left transition-[background-color,box-shadow,transform] duration-500 ease-silk active:scale-[0.98] lg:shrink ${
                      on
                        ? 'bg-white/[0.12] shadow-[0_0_0_1.5px_#CF9424,0_14px_30px_-20px_rgba(0,0,0,0.75)]'
                        : 'bg-mist shadow-[inset_0_0_0_1px_rgba(244,238,226,0.1)] hover:bg-white/[0.12]'
                    }`}
                  >
                    <Icon size={22} weight={on ? 'fill' : 'regular'} className={on ? 'text-gold-ink' : 'text-ink/60'} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-[0.95rem] font-semibold text-ink">{win.app}</span>
                      <span className="block max-w-[14rem] truncate text-[0.78rem] text-muted lg:max-w-none">{win.title}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div ref={panel} className="bezel">
              <div className="bezel-core p-5 sm:p-8">
                <div className="rounded-2xl bg-mist px-4 py-3 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.1)]">
                  <p className="text-[0.72rem] font-medium text-muted">Window in front</p>
                  <p className="mt-1 break-words font-mono text-[0.88rem] text-ink">{w.title}</p>
                  {'folder' in w && w.folder && <p className="mt-1 break-words font-mono text-[0.78rem] text-muted">{w.folder}</p>}
                </div>

                <ol className="mt-5 space-y-1.5" aria-label="Rules, checked in order">
                  {RULES.map((r, i) => {
                    const isMatch = i === w.rule && checked >= i;
                    const missed = checked >= i && i < w.rule;
                    const skipped = done && i > w.rule;
                    return (
                      <li
                        key={r.name}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-[background-color,opacity] duration-300 ${
                          isMatch ? 'bg-gold-soft shadow-[inset_0_0_0_1px_rgba(207,148,36,0.45)]' : ''
                        } ${skipped ? 'opacity-35' : ''}`}
                      >
                        <span className={`narrow tabular w-7 font-mono text-[0.8rem] ${isMatch ? 'text-gold-ink' : 'text-muted'}`}>{i + 1}</span>
                        <span className={`flex-1 text-[0.95rem] ${isMatch ? 'font-semibold text-ink' : missed ? 'text-muted line-through decoration-ink/25' : 'text-ink/80'}`}>
                          {r.name}
                        </span>
                        <span className="w-24 text-right font-mono text-[0.72rem]">
                          {isMatch ? (
                            <span className="inline-flex items-center gap-1 text-gold-ink">
                              <Check size={14} weight="bold" aria-hidden="true" /> match
                            </span>
                          ) : missed ? (
                            <span className="text-muted">no match</span>
                          ) : skipped ? (
                            <span className="text-muted">not needed</span>
                          ) : null}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                <div className="mt-5 min-h-[5.5rem]" aria-live="polite">
                  <AnimatePresence mode="wait">
                    {done && (
                      <motion.div
                        key={pick}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-gold px-5 py-4 text-night"
                      >
                        <span className="text-[0.85rem] text-night/70">{w.detail}</span>
                        <ArrowRight size={16} className="text-night" aria-hidden="true" />
                        <span className="font-semibold text-night">{w.project.name}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
