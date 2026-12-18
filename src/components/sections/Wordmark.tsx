'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PoseMark from '../PoseMark';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

/** The core as a construction drawing again, behind the name in outline: a breath between chapters. */
export default function Wordmark() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-wm]',
        { letterSpacing: '0.04em', fontVariationSettings: "'wdth' 62" },
        {
          letterSpacing: '-0.06em',
          fontVariationSettings: "'wdth' 125",
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: 0.6 },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} aria-label="WorkPulse" className="relative flex min-h-[150dvh] flex-col items-center justify-center overflow-hidden">
      <SceneMark look="night" />
      <PoseMark name="mark" at={0.5} />
      <PoseMark name="gone" at={1} />
      <p
        data-wm
        aria-hidden="true"
        className="text-outline whitespace-nowrap text-[clamp(4.5rem,19vw,22rem)] font-extrabold leading-none tracking-[-0.06em]"
        style={{ WebkitTextStrokeColor: 'rgba(244,238,226,0.42)', color: 'rgba(244,238,226,0.07)' }}
      >
        WorkPulse
      </p>
      <p className="mt-6 max-w-[34rem] px-5 text-balance text-center text-[1.1rem] text-muted">
        One small app on every computer, and your company&rsquo;s own server. That is the whole system.
      </p>
    </section>
  );
}
