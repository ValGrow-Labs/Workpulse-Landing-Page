'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Logo from './Logo';
import PillButton from './PillButton';
import { demoHref, navLinks, site } from '@/lib/site';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

const WORD = 'WorkPulse';

/** The sign-off: links, then the wordmark rising letter by letter and opening up as the page ends. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-mark]',
        { yPercent: 105, fontVariationSettings: "'wdth' 62" },
        {
          yPercent: 0,
          fontVariationSettings: "'wdth' 118",
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '[data-marks]', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
        }
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const year = new Date().getFullYear();
  return (
    <footer ref={root} className="relative z-10 overflow-hidden">
      <SceneMark look="night" />
      <div className="mx-auto flex max-w-page flex-col gap-12 px-5 pt-16 sm:px-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-[26rem]">
          <Logo withCompany />
          <p className="mt-5 text-pretty text-muted">Accurate project hours and timesheets from the work your team already does.</p>
          <PillButton href={demoHref} className="mt-8">
            Book a demo
          </PillButton>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-14 gap-y-3 sm:grid-cols-3">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="group relative w-fit text-muted transition-colors duration-500 hover:text-ink">
              {l.label}
              <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-gold-deep transition-transform duration-500 ease-silk group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
      </div>

      <div data-marks aria-hidden="true" className="mt-16 flex justify-center overflow-hidden px-2 sm:mt-24">
        {Array.from(WORD).map((ch, i) => (
          <span
            key={i}
            data-mark
            className="wide block text-[clamp(3.2rem,14.6vw,16rem)] font-extrabold leading-[0.8] tracking-[-0.06em] text-ink"
            style={{ color: i >= 4 ? '#E2B64E' : undefined }}
          >
            {ch}
          </span>
        ))}
      </div>

      <div className="mx-auto flex max-w-page flex-col gap-2 border-t border-ink/10 px-5 py-6 text-[0.82rem] text-muted sm:flex-row sm:justify-between sm:px-8">
        <p>
          © {year} {site.company}. WorkPulse is a product of {site.company}.
        </p>
        <p>Example names, files and projects on this page are made up.</p>
      </div>
    </footer>
  );
}
