'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import PoseMark from '../PoseMark';
import { chipBus } from '@/lib/chip-bus';
import { WEEK_TOTALS } from '@/lib/chip';
import { PROJECTS } from '@/lib/rules';
import SceneMark from '@/components/SceneMark';

const ROWS = [
  { ...PROJECTS.HAL, swatch: 'bg-gold-deep' },
  { ...PROJECTS.VRN, swatch: 'bg-gold-deep/80' },
  { ...PROJECTS.KTW, swatch: 'bg-gold-deep/60' },
  { ...PROJECTS.ADMIN, swatch: 'bg-ink/55' },
];

const fmt = (h: number) => `${h.toFixed(1)} h`;

/**
 * The week fills itself in: the lid of the core becomes the week grid, and the hours beside it count up with
 * the same scroll position. When the week is full it shows as submitted.
 */
export default function Week() {
  const hoursRef = useRef<(HTMLSpanElement | null)[]>([]);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = -1;
    const write = (p: number) => {
      ROWS.forEach((_, i) => {
        const el = hoursRef.current[i];
        if (el) el.textContent = fmt(WEEK_TOTALS[i] * p);
      });
      const done = p > 0.97;
      if (statusRef.current) statusRef.current.dataset.done = String(done);
    };
    // Without the 3D stage (no WebGL), the numbers simply show the full week.
    write(1);
    const tick = () => {
      const p = chipBus.week;
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      const r = root.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
      write(document.documentElement.dataset.chip === 'ready' ? p : 1);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <section ref={root} aria-labelledby="week-title" className="relative h-[240vh]">
      <SceneMark look="ember" />
      <PoseMark name="week-0" at={0.24} />
      <PoseMark name="week-1" at={0.68} />
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <div className="mx-auto flex h-full max-w-page flex-col justify-end px-5 pb-10 sm:px-8 land:justify-center land:pb-0">
          <div className="max-w-[28rem]">
            <h2 id="week-title" className="wide text-balance text-[clamp(2.2rem,4.6vw,4.4rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
              The week fills itself in.
            </h2>
            <p className="mt-5 text-pretty text-[1.08rem] text-muted">
              Every hour lands on its project as the week goes, with nothing to type in. This is one person&rsquo;s example week.
            </p>
            <dl className="mt-8 space-y-3">
              {ROWS.map((r, i) => (
                <div key={r.name} className="grid grid-cols-[0.75rem_minmax(0,1fr)_auto] items-center gap-3">
                  <span className={`h-3 w-3 rounded-[4px] ${r.swatch}`} aria-hidden="true" />
                  <dt className="truncate">
                    <span className="font-semibold text-ink">{r.name}</span>
                    
                  </dt>
                  <dd className="narrow tabular font-mono text-[0.95rem] text-ink">
                    <span
                      ref={(el) => {
                        hoursRef.current[i] = el;
                      }}
                    >{fmt(WEEK_TOTALS[i])}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p
              ref={statusRef}
              data-done="true"
              className="group/s mt-7 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-[0.9rem] text-muted transition-colors duration-500 data-[done=true]:bg-gold-soft data-[done=true]:text-gold-ink"
            >
              <span className="hidden font-semibold group-data-[done=true]/s:inline">Submitted Monday 06:00, waiting for approval</span>
              <span className="group-data-[done=true]/s:hidden">Filling in as the week goes</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
