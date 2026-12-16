'use client';

import { useRef } from 'react';
import {
  Check,
  FilePdf,
  FolderOpen,
  MicrosoftExcelLogo,
  MicrosoftOutlookLogo,
  MicrosoftPowerpointLogo,
  MicrosoftTeamsLogo,
  X,
} from '@phosphor-icons/react';
import PoseMark from '@/components/PoseMark';
import SceneMark from '@/components/SceneMark';
import KineticText from '@/components/KineticText';
import PlayInView from '@/components/PlayInView';
import { RULES } from '@/lib/rules';
import { useScrub } from '@/lib/scrub';

/** Where the hours go: the made-up projects, each with its own colour. */
const TRAYS = [
  { name: 'Halden rebrand', color: '#E2B64E' },
  { name: 'Veron audit', color: '#7FA3D9' },
  { name: 'Kestrel Tower', color: '#4FBF80' },
  { name: 'Email & admin', color: '#B4ADA1' },
];

/** Six pieces of work from one day, each placed by a different rule (`rule` and `tray` are indexes). */
const ITEMS = [
  { Icon: MicrosoftTeamsLogo, app: 'Teams meeting', title: 'Veron weekly review', from: '#5B5FC7', to: '#262863', rule: 0, tray: 1, min: 45 },
  { Icon: MicrosoftExcelLogo, app: 'Excel', title: 'Q3 figures.xlsx', note: 'Saved in Clients › Halden', from: '#1E7A4A', to: '#0D3B23', rule: 1, tray: 0, min: 70 },
  { Icon: MicrosoftPowerpointLogo, app: 'PowerPoint', title: 'Kestrel Tower pitch.pptx', from: '#C4532F', to: '#4F1A0C', rule: 2, tray: 2, min: 25 },
  { Icon: FilePdf, app: 'PDF', title: 'Signed letter from Veron.pdf', from: '#B23A3A', to: '#4A1212', rule: 3, tray: 1, min: 15 },
  { Icon: FolderOpen, app: 'File Explorer', title: 'Site photos', note: 'Used for Kestrel Tower last week', from: '#8A6A1E', to: '#3A2A08', rule: 4, tray: 2, min: 30 },
  { Icon: MicrosoftOutlookLogo, app: 'Outlook', title: 'Inbox', from: '#1873C8', to: '#0A2D52', rule: 5, tray: 3, min: 20 },
];

const FULL = 80; // minutes that fill a tray's bar
const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`);

// The timeline: a short lead-in, then one equal slot per piece of work.
const LEAD = 0.06;
const SLOT = 0.9 / ITEMS.length;
// Everything sorted in the example, shown when the last piece of work has landed.
const TOTAL = ITEMS.reduce((sum, it) => sum + it.min, 0);

/**
 * "Powered by rules*": a small sorting machine. Each piece of work arrives in the middle, the rules on the left are
 * tried from the top (a cross for each that doesn't fit), the first one that fits turns gold, and the work flies
 * into its project's tray on the right, whose hours count up. The scene holds still while you scroll.
 */
export default function Rules() {
  const root = useRef<HTMLElement>(null);

  useScrub(
    root,
    (tl, el) => {
      const q = (s: string, from: ParentNode = el) => Array.from(from.querySelectorAll<HTMLElement>(s));
      const rows = q('[data-rule]');
      const cards = q('[data-r-card]');
      const trays = q('[data-tray]');
      const marks = rows.flatMap((r) => q('[data-r-hl],[data-r-gold],[data-r-x],[data-r-ok]', r));

      tl.set(cards, { opacity: 0, y: 40, x: 0, scale: 0.94 }, 0);
      tl.set(marks, { opacity: 0 }, 0);
      tl.set(q('[data-r-to]'), { opacity: 0 }, 0);
      tl.set(q('[data-tray-bar]'), { scaleX: 0 }, 0);
      tl.set(q('[data-r-done]'), { opacity: 0, y: 24 }, 0);

      const totals = TRAYS.map(() => 0);
      ITEMS.forEach((it, i) => {
        const s = LEAD + i * SLOT;
        const card = cards[i];
        const tray = trays[it.tray];

        // 1. The work arrives.
        tl.to(card, { opacity: 1, y: 0, scale: 1, duration: SLOT * 0.12 }, s);

        // 2. The rules are tried from the top until one fits.
        const scan0 = s + SLOT * 0.14;
        const step = (SLOT * 0.42) / (it.rule + 1);
        for (let r = 0; r <= it.rule; r++) {
          const at = scan0 + r * step;
          const hl = rows[r].querySelector('[data-r-hl]');
          tl.to(hl, { opacity: 1, duration: step * 0.3 }, at);
          if (r < it.rule) {
            tl.to(rows[r].querySelector('[data-r-x]'), { opacity: 1, duration: step * 0.3 }, at + step * 0.35);
            tl.to(hl, { opacity: 0, duration: step * 0.3 }, at + step * 0.65);
          } else {
            tl.to([rows[r].querySelector('[data-r-gold]'), rows[r].querySelector('[data-r-ok]')], { opacity: 1, duration: step * 0.4 }, at + step * 0.3);
            tl.to(card.querySelector('[data-r-wait]'), { opacity: 0, duration: SLOT * 0.04 }, at + step * 0.3);
            tl.to(card.querySelector('[data-r-to]'), { opacity: 1, duration: SLOT * 0.05 }, at + step * 0.4);
          }
        }

        // 3. Into the project's tray, whose hours count up.
        const fly = s + SLOT * 0.7;
        tl.to(
          card,
          {
            x: () => {
              const a = card.getBoundingClientRect();
              const b = tray.getBoundingClientRect();
              return b.left + b.width / 2 - (a.left + a.width / 2);
            },
            y: () => {
              const a = card.getBoundingClientRect();
              const b = tray.getBoundingClientRect();
              return b.top + b.height / 2 - (a.top + a.height / 2);
            },
            scale: 0.25,
            opacity: 0,
            duration: SLOT * 0.14,
            ease: 'power2.in',
          },
          fly
        );
        const before = totals[it.tray];
        totals[it.tray] += it.min;
        const after = totals[it.tray];
        const land = fly + SLOT * 0.12;
        const hl = tray.querySelector('[data-tray-hl]');
        tl.to(hl, { opacity: 1, duration: SLOT * 0.04 }, land);
        tl.to(hl, { opacity: 0, duration: SLOT * 0.08 }, land + SLOT * 0.08);
        tl.to(tray.querySelector('[data-tray-bar]'), { scaleX: Math.min(1, after / FULL), duration: SLOT * 0.1 }, land);
        const n = tray.querySelector<HTMLElement>('[data-tray-n]')!;
        const count = { v: before };
        tl.to(count, { v: after, duration: SLOT * 0.1, onUpdate: () => void (n.textContent = fmt(Math.round(count.v))) }, land);

        // 4. The rules reset for the next piece of work.
        if (i < ITEMS.length - 1) tl.to(marks, { opacity: 0, duration: SLOT * 0.06 }, s + SLOT * 0.9);
      });

      // 5. The total, once everything has landed. With reduced motion the chapter rests here.
      tl.to(q('[data-r-done]'), { opacity: 1, y: 0, duration: 0.03 }, 0.95);
    }
  );

  return (
    <section ref={root} id="how" className="relative h-[420vh]">
      <SceneMark look="aura" from={0} to={1} />
      <PoseMark name="gone" at={0.02} />
      <PoseMark name="gone" at={0.97} />

      <div className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden px-5 pb-6 pt-24 sm:px-8 land:pb-10 land:pt-28">
        <PlayInView className="relative text-center">
          <h2 className="text-[clamp(2.8rem,8vw,7.6rem)] font-bold leading-[0.9] tracking-[-0.055em] text-ink">
            <span className="sr-only">Powered by rules.</span>
            <KineticText lines={['Powered by rules*']} stagger={0.03} />
          </h2>
          <p className="semiwide mt-2 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-gold-ink">Simple, and always in order</p>
        </PlayInView>

        <div className="mx-auto mt-6 grid w-full max-w-[84rem] flex-1 grid-cols-1 content-center gap-5 land:mt-4 land:grid-cols-[minmax(0,21rem)_minmax(0,1fr)_minmax(0,19rem)] land:items-center land:gap-10">
          {/* The rules, tried from the top. */}
          <ol className="order-3 space-y-1 land:order-1" aria-label="The rules, in the order they are checked">
            {RULES.map((r, i) => (
              <li key={r.name} data-rule className="relative flex items-center gap-3 rounded-xl px-3 py-1.5 land:py-2.5">
                <span data-r-hl aria-hidden="true" className="absolute inset-0 rounded-xl bg-white/10" />
                <span data-r-gold aria-hidden="true" className="absolute inset-0 rounded-xl bg-gold/20 shadow-[inset_0_0_0_1px_rgba(226,182,78,0.7)]" />
                <span className="narrow tabular relative w-4 font-mono text-[0.8rem] font-semibold text-gold-ink">{i + 1}</span>
                <span className="semiwide relative flex-1 text-[0.88rem] font-bold tracking-[-0.01em] text-ink land:text-[1rem]">{r.name}</span>
                <span className="relative grid h-5 w-5 place-items-center" aria-hidden="true">
                  <X data-r-x weight="bold" className="col-start-1 row-start-1 h-4 w-4 text-ink/45" />
                  <Check data-r-ok weight="bold" className="col-start-1 row-start-1 h-4 w-4 text-gold" />
                </span>
              </li>
            ))}
          </ol>

          {/* The piece of work being sorted. */}
          <div className="relative order-1 mx-auto h-[10.5rem] w-full max-w-[24rem] land:order-2 land:h-[12.5rem]" aria-hidden="true">
            {ITEMS.map((it) => (
              <div
                key={it.title}
                data-r-card
                className="absolute inset-x-0 top-0 overflow-hidden rounded-[1.25rem] text-cream opacity-0 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] will-change-transform"
                style={{ background: `linear-gradient(165deg, ${it.from}, ${it.to})` }}
              >
                <div className="flex items-start gap-3 px-5 pt-4 land:pt-5">
                  <it.Icon weight="fill" className="mt-0.5 h-7 w-7 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[0.75rem] font-medium text-white/70">{it.app}</p>
                    <p className="semiwide truncate text-[1.05rem] font-bold leading-tight land:text-[1.15rem]">{it.title}</p>
                    {it.note && <p className="mt-0.5 truncate text-[0.78rem] text-white/70">{it.note}</p>}
                  </div>
                </div>
                <div className="m-3 grid rounded-xl bg-black/25 px-4 py-2.5 land:m-4 land:py-3">
                  <span data-r-wait className="col-start-1 row-start-1 self-center text-[0.85rem] text-white/75">
                    Checking the rules&hellip;
                  </span>
                  <span data-r-to className="col-start-1 row-start-1">
                    <span className="block text-[0.72rem] text-white/70">Rule {it.rule + 1} fits</span>
                    <span className="wide block truncate text-[1.25rem] font-extrabold leading-tight tracking-[-0.03em] text-gold land:text-[1.4rem]">
                      {TRAYS[it.tray].name}
                    </span>
                  </span>
                </div>
              </div>
            ))}
            <div data-r-done className="absolute inset-0 grid place-content-center text-center opacity-0">
              <p className="text-[0.9rem] text-ink/75">All sorted, by itself</p>
              <p className="wide tabular mt-1 text-[2.4rem] font-extrabold leading-none tracking-[-0.04em] text-gold land:text-[3rem]">
                {fmt(TOTAL)}
              </p>
              <p className="mt-2 text-[0.9rem] text-ink/75">with nothing filled in by hand</p>
            </div>
          </div>

          {/* Where the hours land. */}
          <ul className="order-2 grid grid-cols-2 gap-2 land:order-3 land:grid-cols-1 land:gap-3" aria-label="Hours by project">
            {TRAYS.map((t) => (
              <li key={t.name} data-tray className="relative overflow-hidden rounded-2xl bg-white/[0.07] px-3.5 py-2.5 ring-1 ring-white/10 land:px-4 land:py-3">
                <span data-tray-hl aria-hidden="true" className="absolute inset-0 bg-gold/20 opacity-0" />
                <div className="relative flex items-baseline justify-between gap-2">
                  <span className="semiwide truncate text-[0.82rem] font-bold text-ink land:text-[0.98rem]">{t.name}</span>
                  <span data-tray-n className="tabular shrink-0 text-[0.75rem] text-gold-ink land:text-[0.88rem]">
                    0 min
                  </span>
                </div>
                <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <span data-tray-bar className="block h-full origin-left rounded-full" style={{ background: t.color, transform: 'scaleX(0)' }} />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto mt-4 max-w-[42rem] text-pretty text-center text-[0.82rem] leading-relaxed text-muted land:text-[0.95rem]">
          The first rule that fits names the project, every time.{' '}
          <span className="text-ink">
            <span className="font-semibold text-gold-ink">*</span> And AI, only if you switch it on.
          </span>
          <span className="hidden land:inline">
            {' '}
            It looks at the titles the rules couldn&rsquo;t place, never at people&rsquo;s names, and an admin accepts or rejects what it suggests.
          </span>
        </p>
      </div>
    </section>
  );
}
