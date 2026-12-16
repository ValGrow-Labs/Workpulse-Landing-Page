'use client';

import { useRef } from 'react';
import { EyeSlash, FilePdf, MicrosoftExcelLogo, MicrosoftOutlookLogo, MicrosoftPowerpointLogo, MicrosoftTeamsLogo, MicrosoftWordLogo } from '@phosphor-icons/react';
import PoseMark from '@/components/PoseMark';
import SceneMark from '@/components/SceneMark';
import { useScrub } from '@/lib/scrub';

/** Made-up windows from a working day, each with the one line WorkPulse reads and what placed it, in plain words. */
const WINDOWS = [
  { app: 'Excel', Icon: MicrosoftExcelLogo, from: '#1E7A4A', to: '#0D3B23', title: 'Q3 figures.xlsx - Excel', rule: 'its folder', project: 'Halden rebrand' },
  { app: 'PowerPoint', Icon: MicrosoftPowerpointLogo, from: '#C4532F', to: '#4F1A0C', title: 'Kestrel Tower pitch.pptx - PowerPoint', rule: 'the file name', project: 'Kestrel Tower' },
  { app: 'Teams', Icon: MicrosoftTeamsLogo, from: '#5B5FC7', to: '#262863', title: 'Veron weekly review | Microsoft Teams', rule: 'the meeting name', project: 'Veron audit' },
  { app: 'PDF', Icon: FilePdf, from: '#B23A3A', to: '#4A1212', title: 'Signed letter from Veron.pdf - Acrobat', rule: 'a client name', project: 'Veron audit' },
  { app: 'Outlook', Icon: MicrosoftOutlookLogo, from: '#1873C8', to: '#0A2D52', title: 'Inbox - Outlook', rule: 'the app', project: 'Email & admin' },
  { app: 'Word', Icon: MicrosoftWordLogo, from: '#3A62B8', to: '#16264D', title: 'Tender notes.docx - Word', rule: 'what the team did before', project: 'Kestrel Tower' },
] as const;

/**
 * "Every 5 seconds, it reads one line": a giant line of type crosses the screen, then the windows of a working
 * day slide through a frame one after another. In each, only the title bar is read; the rest is never looked at.
 */
export default function Capture() {
  const root = useRef<HTMLElement>(null);

  useScrub(root, (tl, el) => {
    const frame = el.querySelector<HTMLElement>('[data-c-frame]')!;
    const track = el.querySelector<HTMLElement>('[data-c-track]')!;
    const cards = Array.from(el.querySelectorAll<HTMLElement>('[data-c-card]'));
    const n = cards.length;
    const proxy = { s: -2.4 };
    const render = () => {
      const fw = frame.offsetWidth;
      const gap = fw * 0.16;
      const x = -(proxy.s * (fw + gap));
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      cards.forEach((c, i) => {
        c.style.left = `${i * (fw + gap)}px`;
        const d = Math.abs(i - proxy.s);
        const k = Math.min(1, d);
        c.style.transform = `scale(${(1 - k * 0.34).toFixed(3)})`;
        c.style.opacity = String(Math.max(0, 1 - Math.max(0, d - 0.2) * 0.42).toFixed(3));
        c.style.filter = `saturate(${(1 - k * 0.5).toFixed(2)}) brightness(${(1 - k * 0.35).toFixed(2)})`;
        c.toggleAttribute('data-on', d < 0.35);
      });
    };
    render();
    tl.fromTo('[data-c-big]', { xPercent: 0, x: () => window.innerWidth }, { xPercent: -100, x: 0, duration: 0.34 }, 0);
    tl.fromTo('[data-c-frame]', { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.12 }, 0.06);
    tl.fromTo('[data-c-cap]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.08 }, 0.26);
    tl.fromTo(proxy, { s: -2.4 }, { s: n - 1, duration: 0.7, onUpdate: render }, 0.24);
  });

  return (
    <section ref={root} aria-labelledby="capture-title" className="relative h-[480vh]">
      <SceneMark look="capture" />
      <PoseMark name="gone-right" at={0.02} />

      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <p
          data-c-big
          aria-hidden="true"
          className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap pl-[4vw] text-[clamp(4.5rem,14vw,15rem)] font-bold leading-none tracking-[-0.055em] text-ink glow-text motion-reduce:hidden"
        >
          it reads one line.
        </p>

        <h2 id="capture-title" data-c-cap className="absolute left-5 top-24 z-10 max-w-[16rem] sm:left-8 land:top-1/2 land:-translate-y-1/2">
          <span className="semiwide block text-[0.82rem] font-semibold uppercase tracking-[0.14em] text-muted">Every 5 seconds,</span>
          <span className="mt-1 block text-[1.7rem] font-bold leading-tight tracking-[-0.03em] text-ink">it reads one line.</span>
          <span className="mt-4 hidden text-[0.95rem] leading-relaxed text-muted land:block">
            The title of the window in front. Never the screen, never what you type.
          </span>
        </h2>

        {/* The frame every window passes through. */}
        <div
          data-c-frame
          className="absolute left-1/2 top-[54%] h-[60dvh] w-[min(78vw,22rem)] -translate-x-1/2 -translate-y-1/2 land:top-1/2 land:h-[74dvh] land:w-[min(30vw,27rem)]"
        >
          <div aria-hidden="true" className="absolute -inset-3 rounded-[1.6rem] border border-dashed border-gold/60">
            {['left-0 top-0 -translate-x-1/2 -translate-y-1/2', 'right-0 top-0 translate-x-1/2 -translate-y-1/2', 'left-0 bottom-0 -translate-x-1/2 translate-y-1/2', 'right-0 bottom-0 translate-x-1/2 translate-y-1/2'].map((c) => (
              <span key={c} className={`absolute h-2.5 w-2.5 bg-gold ${c}`} />
            ))}
          </div>
          <ul data-c-track className="absolute inset-0" aria-label="Windows from a working day">
            {WINDOWS.map((w) => (
              <li
                key={w.title}
                data-c-card
                className="group absolute top-0 flex h-full w-full origin-center flex-col overflow-hidden rounded-[1.25rem] text-cream shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] will-change-transform"
                style={{ background: `linear-gradient(165deg, ${w.from}, ${w.to})` }}
              >
                <div className="relative m-3 flex items-center gap-2.5 rounded-xl bg-black/30 px-3 py-2.5 ring-1 ring-white/10 transition-[box-shadow,background-color] duration-500 group-data-[on]:bg-black/45 group-data-[on]:shadow-[0_0_0_2px_#E2B64E,0_0_40px_-4px_rgba(226,182,78,0.8)]">
                  <w.Icon weight="fill" className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 truncate font-mono text-[0.74rem] leading-tight">{w.title}</span>
                </div>
                <div aria-hidden="true" className="relative mx-3 flex-1 overflow-hidden rounded-xl bg-white/[0.06]">
                  <div className="space-y-2.5 p-4 blur-[3px]">
                    {[92, 70, 84, 55, 77, 63, 88, 48, 72].map((wd, i) => (
                      <span key={i} className="block h-2.5 rounded-full bg-white/25" style={{ width: `${wd}%` }} />
                    ))}
                  </div>
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-[0.8rem] font-semibold text-white/80">
                    <EyeSlash className="h-6 w-6" aria-hidden="true" />
                    Content never read
                  </span>
                </div>
                <div className="m-3 rounded-xl bg-black/35 px-4 py-3 ring-1 ring-white/10">
                  <span className="block font-mono text-[0.7rem] text-white/70">Placed by {w.rule}</span>
                  <span className="wide mt-0.5 block text-[1.6rem] font-extrabold leading-tight tracking-[-0.03em] text-gold">{w.project}</span>
                </div>
                <span className="sr-only">
                  {w.app}: WorkPulse reads the title &ldquo;{w.title}&rdquo; and puts it on {w.project}, going by {w.rule}.
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
