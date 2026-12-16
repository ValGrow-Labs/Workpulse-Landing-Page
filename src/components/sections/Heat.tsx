'use client';

import { useEffect, useRef } from 'react';
import { Thermometer } from '@phosphor-icons/react';
import PoseMark from '@/components/PoseMark';
import SceneMark from '@/components/SceneMark';
import { useScrub } from '@/lib/scrub';

/* A made-up week for one person: [start, end, project] in minutes from midnight; gaps are time away. */
type Block = [number, number, keyof typeof PROJ];
const PROJ = {
  HAL: { label: 'Halden rebrand', color: [226, 182, 78] },
  VRN: { label: 'Veron audit', color: [127, 163, 217] },
  KTW: { label: 'Kestrel Tower', color: [79, 191, 128] },
  ADM: { label: 'Email & admin', color: [154, 147, 138] },
} as const;
const h = (hh: number, mm = 0) => hh * 60 + mm;
const WEEK: Block[][] = [
  [[h(9), h(9, 35), 'ADM'], [h(9, 35), h(12, 30), 'HAL'], [h(13, 15), h(14), 'VRN'], [h(14), h(16, 40), 'HAL'], [h(16, 50), h(17, 55), 'KTW']],
  [[h(9, 5), h(9, 30), 'ADM'], [h(9, 30), h(11), 'VRN'], [h(11), h(12, 40), 'KTW'], [h(13, 20), h(17, 30), 'KTW']],
  [[h(8, 55), h(10, 50), 'HAL'], [h(10, 50), h(11, 10), 'ADM'], [h(11, 10), h(12, 35), 'VRN'], [h(13, 10), h(15, 30), 'HAL'], [h(15, 40), h(17, 45), 'VRN']],
  [[h(9), h(9, 25), 'ADM'], [h(9, 25), h(12, 45), 'KTW'], [h(13, 30), h(14, 30), 'HAL'], [h(14, 30), h(15), 'ADM'], [h(15), h(17, 40), 'HAL']],
  [[h(9, 10), h(11, 45), 'VRN'], [h(11, 45), h(12, 20), 'ADM'], [h(13), h(16, 10), 'HAL'], [h(16, 10), h(17), 'ADM']],
];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const START = h(8, 30);
const END = h(18, 30);
const SLOT = 5;
const COLS = (END - START) / SLOT;

/** For each day and 5-minute slot: the project, and how long the same window had been in front (0-1). */
const GRID = WEEK.map((blocks) =>
  Array.from({ length: COLS }, (_, c) => {
    const t = START + c * SLOT;
    const b = blocks.find(([s, e]) => t >= s && t < e);
    return b ? { p: b[2], heat: Math.min(1, (t - b[0] + SLOT) / 100) } : null;
  })
);
const TOTALS = GRID.map((row) => {
  const min = row.filter(Boolean).length * SLOT;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} m`;
});

const STOPS: [number, number[]][] = [
  [0, [43, 15, 107]],
  [0.35, [138, 31, 168]],
  [0.62, [226, 51, 122]],
  [0.82, [247, 120, 42]],
  [1, [255, 214, 107]],
];
const thermal = (x: number) => {
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [a, ca] = STOPS[i];
    const [b, cb] = STOPS[i + 1];
    if (x <= b) {
      const t = (x - a) / (b - a);
      return ca.map((v, k) => v + (cb[k] - v) * t);
    }
  }
  return STOPS[STOPS.length - 1][1];
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/**
 * "Hours by the hour": one person's week as a heat map of 5-minute slots. First in thermal colours (how long
 * the same window stayed in front), drawn left to right like a scan; then the same slots turn into their
 * projects' colours and each day adds up. A visualisation, not a screen from the product.
 */
export default function Heat() {
  const root = useRef<HTMLElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({ p: 0, draw: () => {} });

  useEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let W = 0;
    let H = 0;
    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.current.draw();
    };
    state.current.draw = () => {
      const p = state.current.p;
      const scan = clamp((p - 0.06) / 0.38) * COLS;
      const mix = clamp((p - 0.5) / 0.18);
      ctx.clearRect(0, 0, W, H);
      const gapY = 10;
      const rowH = (H - gapY * 4) / 5;
      const cw = W / COLS;
      GRID.forEach((row, r) => {
        const y = r * (rowH + gapY);
        row.forEach((cell, c) => {
          const x = c * cw;
          if (c >= scan) {
            ctx.fillStyle = 'rgba(255,255,255,0.045)';
            ctx.fillRect(x + 0.5, y, cw - 1, rowH);
            return;
          }
          if (!cell) {
            ctx.fillStyle = `rgba(255,255,255,${0.06 * (1 - mix) + 0.03})`;
            ctx.fillRect(x + 0.5, y + rowH * 0.42, cw - 1, rowH * 0.16);
            return;
          }
          const th = thermal(cell.heat);
          const pc = PROJ[cell.p].color;
          const col = th.map((v, k) => Math.round(v + (pc[k] - v) * mix));
          ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
          ctx.fillRect(x + 0.5, y, cw - 1, rowH);
        });
      });
      // The scan line at the leading edge.
      if (scan > 0 && scan < COLS) {
        const x = scan * cw;
        const g = ctx.createLinearGradient(x - 40, 0, x + 4, 0);
        g.addColorStop(0, 'rgba(255,236,190,0)');
        g.addColorStop(1, 'rgba(255,236,190,0.85)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 40, 0, 44, H);
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    return () => ro.disconnect();
  }, []);

  useScrub(
    root,
    (tl) => {
      const proxy = { p: 0 };
      tl.fromTo(
        proxy,
        { p: 0 },
        {
          p: 1,
          duration: 1,
          onUpdate: () => {
            state.current.p = proxy.p;
            state.current.draw();
          },
        },
        0
      );
      tl.fromTo('[data-heat-scale]', { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.5);
      tl.fromTo('[data-heat-legend]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.1 }, 0.56);
      tl.fromTo('[data-heat-total]', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.12, stagger: 0.02 }, 0.66);
      tl.fromTo('[data-heat-a]', { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0.5);
      tl.fromTo('[data-heat-b]', { opacity: 0 }, { opacity: 1, duration: 0.08 }, 0.56);
    },
    {
      onUpdate: (p) => {
        // Reduced motion: the finished week.
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          state.current.p = p;
          state.current.draw();
        }
      },
    }
  );

  return (
    <section ref={root} aria-labelledby="heat-title" className="relative h-[360vh]">
      <SceneMark look="thermal" from={0} to={0.5} />
      <SceneMark look="steel" from={0.5} to={1} />
      <PoseMark name="gone" at={0} />
      <PoseMark name="gone" at={0.97} />

      <div className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden land:flex-row">
        {/* The side panel. */}
        <div className="relative z-10 flex flex-col px-5 pt-24 sm:px-8 land:w-[30vw] land:max-w-[28rem] land:justify-between land:pb-12 land:pt-32">
          <div>
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20">
              <Thermometer className="h-5 w-5 text-ink" />
            </span>
            <h2 id="heat-title" className="semiwide mt-5 text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-ink">
              Hours by the hour
            </h2>
            <p className="mt-3 max-w-[22rem] text-pretty text-[0.98rem] leading-relaxed text-muted">
              Every check lands in its place on the week. Put together, they make a timesheet nobody had to type, down to the minute.
            </p>
          </div>
          <p className="wide relative mt-6 hidden text-[clamp(1.6rem,2.4vw,2.4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-ink land:block">
            <span data-heat-a className="block">Long stretches run hot.</span>
            <span data-heat-b className="absolute inset-x-0 top-0 block opacity-0 motion-reduce:opacity-100">Every minute, placed.</span>
          </p>
        </div>

        {/* The heat map. */}
        <div className="relative flex flex-1 flex-col justify-center px-5 pb-16 pt-6 sm:px-8 land:pb-20 land:pr-16 land:pt-24">
          <div className="grid grid-cols-[2.6rem_minmax(0,1fr)_5.2rem] gap-x-3 sm:grid-cols-[3rem_minmax(0,1fr)_6rem]">
            <ul className="grid grid-rows-5 gap-[10px] py-0" aria-hidden="true">
              {DAYS.map((d) => (
                <li key={d} className="flex items-center font-mono text-[0.74rem] text-muted">
                  {d}
                </li>
              ))}
            </ul>
            <canvas
              ref={cvRef}
              className="h-[38dvh] w-full land:h-[52dvh]"
              role="img"
              aria-label={`One person's week in 5-minute slots, Monday to Friday. Daily totals: ${DAYS.map((d, i) => `${d} ${TOTALS[i]}`).join(', ')}.`}
            />
            <ul className="grid grid-rows-5 gap-[10px]" aria-hidden="true">
              {TOTALS.map((t, i) => (
                <li key={i} data-heat-total className="narrow tabular flex items-center justify-end font-mono text-[0.86rem] font-semibold text-ink opacity-0 motion-reduce:opacity-100">
                  {t}
                </li>
              ))}
            </ul>
            <span />
            <div className="mt-2 flex justify-between font-mono text-[0.7rem] text-muted" aria-hidden="true">
              <span>08:30</span>
              <span>12:00</span>
              <span>15:00</span>
              <span>18:30</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
            <div className="relative min-h-[2.5rem]">
              <div data-heat-scale className="flex items-center gap-3 text-[0.78rem] text-muted motion-reduce:hidden">
                <span>Quick switches</span>
                <span className="h-2 w-36 rounded-full" style={{ background: 'linear-gradient(90deg,#2B0F6B,#8A1FA8,#E2337A,#F7782A,#FFD66B)' }} />
                <span>Long stretches</span>
              </div>
              <ul data-heat-legend className="absolute left-0 top-0 flex flex-wrap gap-x-5 gap-y-2 text-[0.8rem] text-ink opacity-0 motion-reduce:static motion-reduce:opacity-100">
                {Object.values(PROJ).map((p) => (
                  <li key={p.label} className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: `rgb(${p.color.join(',')})` }} />
                    {p.label}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-right text-[0.78rem] leading-relaxed text-muted">An example week, drawn five minutes at a time</p>
          </div>
        </div>
      </div>
    </section>
  );
}
