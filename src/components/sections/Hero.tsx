'use client';

import { useRef } from 'react';
import { AppleLogo, LinuxLogo, WindowsLogo } from '@phosphor-icons/react';
import PoseMark from '@/components/PoseMark';
import SceneMark from '@/components/SceneMark';
import KineticText from '@/components/KineticText';
import PillButton from '@/components/PillButton';
import { useScrub } from '@/lib/scrub';
import { demoHref } from '@/lib/site';

/**
 * The opening scene. On a cobalt blueprint the WorkPulse core is drawn to scale; as you scroll, the drawing
 * turns solid and the light changes to warm graphite. The words sit either side of the object (stacked under
 * it on phones) and step aside as it leaves.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useScrub(
    root,
    (tl) => {
      tl.fromTo('[data-h-cue]', { opacity: 1 }, { opacity: 0, duration: 0.12 }, 0);
      tl.fromTo('[data-h-left]', { x: 0, opacity: 1 }, { x: -80, opacity: 0, duration: 0.25 }, 0.72);
      tl.fromTo('[data-h-right]', { x: 0, opacity: 1 }, { x: 80, opacity: 0, duration: 0.25 }, 0.72);
    },
    { still: 0 }
  );

  return (
    <section ref={root} id="top" className="relative h-[230vh]">
      <SceneMark look="blueprint" from={0} to={0.3} />
      <SceneMark look="ember" from={0.3} to={1} />
      <PoseMark name="blueprint" at={0.218} />
      <PoseMark name="hero" at={0.52} />
      <PoseMark name="hero-out" at={0.94} />

      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div className="mx-auto flex h-full max-w-[96rem] flex-col justify-end gap-6 px-5 pb-10 sm:px-8 land:flex-row land:items-center land:justify-between land:pb-0">
          <div data-h-left className="land:w-[34vw] land:max-w-[34rem]">
            <h1 className="wide text-[clamp(2.3rem,3.7vw,4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.045em] text-ink">
              <span className="sr-only">Stop asking where the hours went.</span>
              <KineticText lines={['Stop asking', 'where the', 'hours went.']} delay={0.5} stagger={0.02} />
            </h1>
          </div>
          <div data-h-right className="land:w-[26vw] land:max-w-[24rem]">
            <p className="k-fade text-pretty text-[1.05rem] leading-relaxed text-muted sm:text-[1.12rem]" style={{ animationDelay: '1s' }}>
              WorkPulse puts every working hour on the right project, by itself. No timers to start, no timesheets to fill in, and
              live hours for every project.
            </p>
            <div className="k-fade mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: '1.15s' }}>
              <PillButton href={demoHref}>Book a demo</PillButton>
              <PillButton href="#how" variant="ghost">
                How it works
              </PillButton>
            </div>
            <p className="k-fade mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] text-muted" style={{ animationDelay: '1.3s' }}>
              <span>Runs on</span>
              <span className="inline-flex items-center gap-1.5 text-ink">
                <WindowsLogo size={16} aria-hidden="true" /> Windows
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink">
                <AppleLogo size={16} aria-hidden="true" /> macOS
              </span>
              <span className="inline-flex items-center gap-1.5 text-ink">
                <LinuxLogo size={16} aria-hidden="true" /> Linux
              </span>
            </p>
          </div>
        </div>

        <div data-h-cue aria-hidden="true" className="k-fade absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-muted land:flex" style={{ animationDelay: '1.6s' }}>
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-ink/25">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold" />
          </span>
          Scroll to continue
        </div>
      </div>
    </section>
  );
}
