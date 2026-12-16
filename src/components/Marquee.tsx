'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

const WORDS = ['Engineering', 'Architecture', 'Software & IT', 'Consulting', 'Finance', 'Agencies', 'Legal', 'Accounting'];

function Beat() {
  return (
    <svg viewBox="0 0 40 24" className="mx-[0.35em] inline-block h-[0.5em] w-[0.85em] align-middle" aria-hidden="true">
      <path d="M1 13h10l3-8 5 15 4-10 2 3h14" fill="none" stroke="#CF9424" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The industries, sliding past in quiet type. Scrolling speeds the band up and leans it into the
 * direction of travel; it settles back when the page stops.
 */
export default function Marquee() {
  const band = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = track.current;
    const b = band.current;
    if (!t || !b) return;
    const loop = gsap.to(t, { xPercent: -50, ease: 'none', duration: 38, repeat: -1 });
    const skewTo = gsap.quickTo(b, 'skewX', { duration: 0.6, ease: 'power3' });
    let dir = 1;
    let lastUpdate = 0;
    const st = ScrollTrigger.create({
      trigger: b,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const v = self.getVelocity();
        dir = self.direction;
        lastUpdate = performance.now();
        loop.timeScale(Math.min(6, 1 + Math.abs(v) / 260) * dir);
        skewTo(gsap.utils.clamp(-9, 9, -v / 260));
      },
    });
    // When the page stops, the band eases back to its own pace and straightens up.
    const settle = () => {
      if (performance.now() - lastUpdate < 120) return;
      const target = dir < 0 ? -1 : 1;
      loop.timeScale(loop.timeScale() + (target - loop.timeScale()) * 0.05);
      skewTo(0);
    };
    gsap.ticker.add(settle);
    return () => {
      loop.kill();
      st.kill();
      gsap.ticker.remove(settle);
    };
  }, []);

  const row = (
    <span className="flex shrink-0 items-center">
      {WORDS.map((w) => (
        <span key={w} className="flex items-center whitespace-nowrap">
          <span className="text-ink/[0.2] transition-colors duration-500 hover:text-ink">{w}</span>
          <Beat />
        </span>
      ))}
    </span>
  );

  return (
    <section aria-label="Industries WorkPulse serves" className="relative z-10 overflow-hidden py-10 sm:py-14">
      <SceneMark look="ember" />
      <div ref={band} className="mask-fade-x">
        <div ref={track} className="wide flex w-max text-[clamp(2.4rem,6vw,5.6rem)] font-extrabold leading-none tracking-[-0.045em]" aria-hidden="true">
          {row}
          {row}
        </div>
      </div>
      <p className="sr-only">Engineering, architecture, software and IT, consulting, finance, agencies, legal and accounting.</p>
    </section>
  );
}
