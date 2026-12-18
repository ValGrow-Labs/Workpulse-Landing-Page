'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SceneMark from '@/components/SceneMark';

gsap.registerPlugin(ScrollTrigger);

/** One made-up hour, 09:00 to 10:00, as 720 checks five seconds apart. */
const RUNS = [
  { n: 319, color: '#E2B64E', label: 'Q3 figures.xlsx, Excel', code: 'Halden rebrand' },
  { n: 55, color: '#5B5B63', label: 'Inbox, Outlook', code: 'Email & admin' },
  { n: 120, color: 'idle', label: 'No keyboard or mouse', code: 'Away from the desk' },
  { n: 226, color: '#8A6512', label: 'Veron weekly review, Teams', code: 'Veron audit' },
];
const TOTAL = 720;
const COLS = 48;
const ROWS = TOTAL / COLS;

const clock = (checks: number) => {
  const s = checks * 5;
  const m = Math.floor(s / 60);
  return `${String(9 + Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
const span = (checks: number) => {
  const s = checks * 5;
  const m = Math.floor(s / 60);
  return m ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`;
};

/**
 * One hour, up close: as the section scrolls past, the hour fills in five seconds at a time, and each run of the
 * same window closes into a session.
 */
export default function Samples() {
  const root = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const runRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    const c = cv.current;
    if (!el || !c) return;
    const g = c.getContext('2d');
    if (!g) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const colorAt: string[] = [];
    RUNS.forEach((r) => {
      for (let i = 0; i < r.n; i++) colorAt.push(r.color);
    });
    let size = { w: 0, h: 0, dpr: 1 };
    let shown = -1;

    const draw = (count: number) => {
      const { w, h, dpr } = size;
      if (!w) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const cell = w / COLS;
      const r = Math.max(1.4, cell * 0.32);
      for (let i = 0; i < TOTAL; i++) {
        const x = (i % COLS) * cell + cell / 2;
        const y = Math.floor(i / COLS) * cell + cell / 2;
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        if (i < count) {
          const col = colorAt[i];
          if (col === 'idle') {
            g.strokeStyle = 'rgba(244,238,226,0.5)';
            g.lineWidth = 1.2;
            g.stroke();
          } else {
            g.fillStyle = col;
            g.fill();
          }
        } else {
          g.fillStyle = 'rgba(244,238,226,0.13)';
          g.fill();
        }
      }
    };

    const fit = () => {
      const w = c.parentElement!.clientWidth;
      const h = (w / COLS) * ROWS;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      c.style.height = `${h}px`;
      size = { w, h, dpr };
      draw(Math.max(0, shown));
    };

    const show = (p: number) => {
      const count = Math.round(p * TOTAL);
      if (count === shown) return;
      shown = count;
      draw(count);
      if (timeRef.current) timeRef.current.textContent = clock(count);
      let acc = 0;
      RUNS.forEach((r, i) => {
        acc += r.n;
        runRefs.current[i]?.toggleAttribute('data-closed', count >= acc);
      });
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c.parentElement!);

    if (reduce) {
      show(1);
      return () => ro.disconnect();
    }
    show(0);
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (s) => show(Math.min(1, s.progress * 1.12)),
    });
    return () => {
      st.kill();
      ro.disconnect();
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="hour-title" className="relative h-[260vh]">
      <SceneMark look="steel" />
      <div className="sticky top-0 flex h-[100dvh] items-center overflow-hidden">
        <div className="mx-auto w-full max-w-page px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 id="hour-title" className="wide text-balance text-[clamp(2.2rem,4.6vw,4.4rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
                One hour is 720 checks.
              </h2>
              <p className="mt-5 max-w-[38rem] text-pretty text-[1.08rem] text-muted">
                One check every 5 seconds notes the app and the window in front. Time on the same window becomes one block of
                work, and those blocks are what leave the computer.
              </p>
            </div>
            <p className="narrow tabular font-mono text-[clamp(1.6rem,3vw,2.6rem)] text-ink" aria-hidden="true">
              <span ref={timeRef}>09:00:00</span>
            </p>
          </div>

          <div className="mt-10">
            <canvas ref={cv} className="block w-full" role="img" aria-label="An hour drawn as 720 dots, coloured by the window that was in front" />
          </div>

          <ol className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {RUNS.reduce<{ start: number; r: (typeof RUNS)[number] }[]>((acc, r) => {
              const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].r.n : 0;
              return [...acc, { start, r }];
            }, []).map(({ start, r }, i) => (
              <li
                key={r.label}
                ref={(e) => {
                  runRefs.current[i] = e;
                }}
                className="group/r rounded-2xl bg-mist px-4 py-3 opacity-40 transition-[opacity,background-color,box-shadow] duration-500 data-[closed]:bg-white/[0.12] data-[closed]:opacity-100 data-[closed]:shadow-[0_0_0_1px_rgba(244,238,226,0.11),0_12px_26px_-20px_rgba(0,0,0,0.68)]"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={r.color === 'idle' ? { boxShadow: 'inset 0 0 0 1.5px rgba(244,238,226,0.5)' } : { background: r.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-[0.9rem] font-semibold text-ink">{r.code}</span>
                </div>
                <p className="mt-1 truncate text-[0.82rem] text-muted">{r.label}</p>
                <p className="narrow tabular mt-1 font-mono text-[0.75rem] text-muted">
                  {clock(start)} to {clock(start + r.n)}, {span(r.n)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
