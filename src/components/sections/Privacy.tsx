'use client';

import { useEffect, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Database, EyeSlash, Sparkle, UserFocus, ListChecks } from '@phosphor-icons/react';
import Reveal from '../Reveal';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

const NEVER = ['Screenshots', 'Keystrokes', 'Webcam or audio'];
const RECORDS = ['The app in front and its window title', 'The file and its folder', 'Meetings in Teams and other call apps', 'Time away from the keyboard and mouse'];

function Struck() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  return (
    <ul ref={ref} className="mt-6 space-y-3">
      {NEVER.map((n, i) => (
        <li key={n}>
          <motion.span
            className="semiwide text-[clamp(1.6rem,3vw,2.6rem)] font-extrabold leading-tight tracking-[-0.035em] text-ink/70"
            style={{ backgroundImage: 'linear-gradient(#E2B64E, #E2B64E)', backgroundRepeat: 'no-repeat', backgroundPosition: '0 56%' }}
            initial={reduce ? { backgroundSize: '100% 3px' } : { backgroundSize: '0% 3px' }}
            animate={inView ? { backgroundSize: '100% 3px' } : undefined}
            transition={{ delay: 0.3 + i * 0.25, duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {n}
          </motion.span>
        </li>
      ))}
    </ul>
  );
}

const WORD = 'privacy'.split('');

/**
 * Privacy: the word starts as a password field, seven masking dots and a blinking cursor, and each dot turns into
 * its letter as the chapter scrolls in. Then exactly five facts in an uneven grid. Without motion the word simply
 * reads "privacy".
 */
export default function Privacy() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const cells = gsap.utils.toArray<HTMLElement>('[data-pv-cell]');
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '[data-pv]', start: 'top 85%', end: 'top 30%', scrub: 0.6 },
      });
      cells.forEach((cell, i) => {
        const at = 0.15 + i * 0.1;
        tl.fromTo(cell.querySelector('[data-pv-dot]'), { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.2, duration: 0.12 }, at);
        tl.fromTo(cell.querySelector('[data-pv-ch]'), { opacity: 0, yPercent: 18 }, { opacity: 1, yPercent: 0, duration: 0.16 }, at + 0.04);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="privacy" aria-labelledby="privacy-title" className="relative overflow-hidden pb-24 pt-32 sm:pb-32 sm:pt-48">
      {/* The cards are solid shades of the wine chapter, so they stay readable while the next chapter turns cream. */}
      <SceneMark look="night" from={0} to={1} />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <p className="text-center text-[0.78rem] font-semibold uppercase tracking-[0.16em] t-gold">Private by design</p>
        <h2
          id="privacy-title"
          data-pv
          className="mt-3 text-center text-[clamp(4rem,17vw,19rem)] font-extrabold leading-[0.82] tracking-[-0.065em] t-ink"
          style={{ fontVariationSettings: "'wdth' 125" }}
        >
          <span className="sr-only">privacy</span>
          <span aria-hidden="true" className="inline-flex items-baseline">
            {WORD.map((ch, i) => (
              <span key={i} data-pv-cell className="relative inline-block">
                <span data-pv-ch className="inline-block">
                  {ch}
                </span>
                {/* The masking dot sits on the same line as the letter, so it lines up the way a password field's does. */}
                <span data-pv-dot className="absolute inset-0 flex scale-[0.2] justify-center opacity-0">
                  <span className="inline-block scale-[1.05]">&bull;</span>
                </span>
              </span>
            ))}
            <span className="pv-caret ml-[0.05em] inline-block h-[0.74em] w-[0.055em] translate-y-[0.06em] rounded-full bg-gold" />
          </span>
        </h2>
        <p className="mx-auto mt-8 max-w-[38rem] text-balance text-center text-[1.12rem] t-muted">
          WorkPulse records enough to know which project a file belongs to, and nothing about what anyone writes in it.
        </p>

        <div className="mt-16 grid gap-4 md:grid-cols-6">
          <Reveal className="md:col-span-3">
            <div className="h-full rounded-[1.75rem] bg-[#572B2E] p-7 shadow-[inset_0_0_0_1px_rgba(207,148,36,0.25)] sm:p-9">
              <EyeSlash size={26} className="text-gold-ink" aria-hidden="true" />
              <h3 className="mt-4 text-[0.95rem] font-semibold text-gold-ink">Never recorded</h3>
              <Struck />
            </div>
          </Reveal>
          <Reveal delay={0.06} className="md:col-span-3">
            <div className="bezel h-full">
              <div className="bezel-core h-full p-7 sm:p-9" style={{ background: '#4C2339' }}>
                <ListChecks size={26} className="text-ink" aria-hidden="true" />
                <h3 className="mt-4 text-[0.95rem] font-semibold text-ink">What it does record</h3>
                <ul className="mt-5 space-y-3">
                  {RECORDS.map((r) => (
                    <li key={r} className="semiwide text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.04} className="md:col-span-2">
            <div className="dot-grid h-full rounded-[1.75rem] bg-[#491E35] p-7 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.13)]">
              <Database size={24} className="text-ink" aria-hidden="true" />
              <h3 className="semiwide mt-4 text-[1.15rem] font-bold text-ink">Your own copy</h3>
              <p className="mt-2 text-pretty text-muted">Each company gets its own WorkPulse server and database. Your data never sits next to anyone else&rsquo;s.</p>
            </div>
          </Reveal>
          <Reveal delay={0.08} className="md:col-span-2">
            <div className="h-full rounded-[1.75rem] bg-[#4C2339] p-7 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.08)]">
              <UserFocus size={24} className="text-ink" aria-hidden="true" />
              <h3 className="semiwide mt-4 text-[1.15rem] font-bold text-ink">People see their own hours</h3>
              <p className="mt-2 text-pretty text-muted">Employees see their own data and managers see their team. Unsorted window titles are for admins only.</p>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="md:col-span-2">
            <div className="h-full rounded-[1.75rem] bg-[#542D42] p-7 shadow-[inset_0_0_0_1.5px_rgba(226,182,78,0.7)]">
              <Sparkle size={24} className="text-gold-ink" aria-hidden="true" />
              <h3 className="semiwide mt-4 text-[1.15rem] font-bold text-ink">AI only if you want it</h3>
              <p className="mt-2 text-pretty text-muted">Off unless you switch it on. It sees titles the rules couldn&rsquo;t place, never people&rsquo;s names.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
