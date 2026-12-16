'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import PoseMark from '../PoseMark';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

/**
 * "So quiet, it's invisible": the core flies through a frame in front of the words while the section holds
 * still. The giant line opens up on the width axis as it passes.
 */
export default function Quiet() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-q-big]',
        { xPercent: 6, fontVariationSettings: "'wdth' 70" },
        {
          xPercent: -4,
          fontVariationSettings: "'wdth' 116",
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        }
      );
      gsap.fromTo(
        '[data-q-frame]',
        { scale: 0.86, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 60%', end: 'top top', scrub: 0.6 },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="quiet-title" className="relative h-[300vh]">
      <SceneMark look="ember" />
      <PoseMark name="quiet-in" at={0.1} />
      <PoseMark name="quiet-mid" at={0.5} />
      <PoseMark name="quiet-out" at={0.86} />
      <div className="sticky top-0 flex h-[100dvh] flex-col justify-center overflow-hidden">
        <h2 id="quiet-title" className="relative px-5 sm:px-8">
          <span className="semiwide block text-[clamp(1.3rem,2.4vw,2.2rem)] font-bold tracking-[-0.02em] text-ink">So quiet,</span>
          <span
            data-q-big
            className="block whitespace-nowrap text-[clamp(4.2rem,15.5vw,17rem)] motion-reduce:whitespace-normal font-extrabold leading-[0.86] tracking-[-0.06em] text-ink"
            style={{ fontVariationSettings: "'wdth' 100" }}
          >
            it&rsquo;s invisible.
          </span>
        </h2>

        {/* The frame the core passes through. Frosted, so the words behind it soften. */}
        <div
          data-q-frame
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[58dvh] w-[min(70vw,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-[1.25rem] border border-dashed border-gold/60 bg-white/[0.03] backdrop-blur-[7px] land:w-[30vw]"
        >
          {[
            'left-0 top-0 -translate-x-1/2 -translate-y-1/2',
            'right-0 top-0 translate-x-1/2 -translate-y-1/2',
            'left-0 bottom-0 -translate-x-1/2 translate-y-1/2',
            'right-0 bottom-0 translate-x-1/2 translate-y-1/2',
          ].map((c) => (
            <span key={c} className={`absolute h-2.5 w-2.5 bg-gold-deep ${c}`} />
          ))}
        </div>

        <p className="relative mx-5 mt-10 max-w-[30rem] text-pretty text-[1.08rem] text-muted sm:mx-8 land:absolute land:bottom-14 land:left-8 land:mt-0 land:max-w-[24rem]">
          No timers and no start button. The desktop app starts with Windows, sits in the tray and checks which window is in front
          every 5 seconds.
        </p>
      </div>
    </section>
  );
}
