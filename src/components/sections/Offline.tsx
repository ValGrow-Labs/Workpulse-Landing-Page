'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  Desktop,
  HardDrives,
  MicrosoftExcelLogo,
  MicrosoftOutlookLogo,
  MicrosoftPowerpointLogo,
  MicrosoftTeamsLogo,
  MicrosoftWordLogo,
  FilePdf,
  PlugsConnected,
  Plugs,
} from '@phosphor-icons/react';
import Reveal from '../Reveal';
import SceneMark from '@/components/SceneMark';

const EASE = [0.16, 1, 0.3, 1] as const;

type Item = { id: number; app: number; title: string; code: string; min: number };

const APPS = [MicrosoftExcelLogo, MicrosoftTeamsLogo, MicrosoftPowerpointLogo, MicrosoftWordLogo, MicrosoftOutlookLogo, FilePdf];
const POOL: Omit<Item, 'id'>[] = [
  { app: 0, title: 'Q3 figures.xlsx', code: 'Halden rebrand', min: 26 },
  { app: 1, title: 'Veron weekly review', code: 'Veron audit', min: 45 },
  { app: 2, title: 'Kestrel Tower pitch.pptx', code: 'Kestrel Tower', min: 38 },
  { app: 3, title: 'Audit notes.docx', code: 'Veron audit', min: 21 },
  { app: 4, title: 'Inbox', code: 'Email & admin', min: 12 },
  { app: 5, title: 'Halden brand guide.pdf', code: 'Halden rebrand', min: 9 },
];

function Pill({ item }: { item: Item }) {
  const Icon = APPS[item.app];
  return (
    <motion.li
      layoutId={`s-${item.id}`}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.55, ease: EASE }}
      className="flex items-center gap-2.5 rounded-xl bg-white/[0.12] px-3 py-2 text-[0.8rem] shadow-[0_0_0_1px_rgba(244,238,226,0.11),0_8px_18px_-14px_rgba(0,0,0,0.60)]"
    >
      <Icon size={16} weight="regular" className="shrink-0 text-ink/70" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-ink">{item.title}</span>
      <span className="shrink-0 text-[0.74rem] font-semibold text-gold-ink">{item.code}</span>
    </motion.li>
  );
}

/**
 * Unplug it: a working model of the offline queue. Sessions arrive on the PC; online they go straight up to
 * the server, offline they wait on the PC and go up in order when the connection is back.
 */
export default function Offline() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [online, setOnline] = useState(true);
  const [queue, setQueue] = useState<Item[]>([]);
  const [server, setServer] = useState<Item[]>([]);
  const [synced, setSynced] = useState(0);
  const next = useRef(0);

  // New sessions keep arriving while the demo is on screen.
  useEffect(() => {
    if (!inView) return;
    const make = (): Item => {
      const n = next.current++;
      return { id: n, ...POOL[n % POOL.length] };
    };
    const t = window.setInterval(
      () => {
        const it = make();
        if (online) {
          setServer((s) => [it, ...s].slice(0, 4));
          setSynced((c) => c + 1);
        } else {
          setQueue((q) => (q.length >= 7 ? q : [...q, it]));
        }
      },
      online ? 1900 : 1100
    );
    return () => window.clearInterval(t);
  }, [inView, online]);

  // Back online: the waiting sessions go up one by one, oldest first.
  useEffect(() => {
    if (!online || queue.length === 0) return;
    const first = queue[0];
    const t = window.setTimeout(() => {
      setQueue((q) => q.filter((x) => x.id !== first.id));
      setServer((s) => [first, ...s.filter((x) => x.id !== first.id)].slice(0, 4));
      setSynced((c) => c + 1);
    }, reduce ? 0 : 260);
    return () => window.clearTimeout(t);
  }, [online, queue, reduce]);

  return (
    <section aria-labelledby="offline-title" className="relative py-28 sm:py-40">
      <SceneMark look="capture" />
      <div className="mx-auto grid max-w-page items-center gap-14 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <Reveal>
          <h2 id="offline-title" className="wide text-balance text-[clamp(2.4rem,5vw,4.8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
            Unplug it. Nothing is lost.
          </h2>
          <p className="mt-6 max-w-[30rem] text-pretty text-[1.1rem] text-muted">
            Without a connection, WorkPulse keeps recording on the computer. When the connection is back, the waiting work uploads, in
            order. Try it.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div ref={box} className="bezel">
            <div className="bezel-core dot-grid relative overflow-hidden p-5 sm:p-8">
              <LayoutGroup>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)] sm:items-start">
                  {/* This PC */}
                  <div>
                    <div className="flex items-center gap-2 text-[0.85rem] font-semibold text-ink">
                      <Desktop size={18} aria-hidden="true" /> This computer
                    </div>
                    <p className="mt-1 text-[0.78rem] text-muted">{queue.length ? `${queue.length} waiting to upload` : 'Nothing waiting'}</p>
                    <ul className="mt-4 min-h-[13.5rem] space-y-2 rounded-2xl bg-white/[0.06] p-2.5 shadow-[inset_0_0_0_1px_rgba(244,238,226,0.1)]">
                      <AnimatePresence initial={false}>
                        {queue.map((it) => (
                          <Pill key={it.id} item={it} />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>

                  {/* The connection */}
                  <div className="flex flex-col items-center gap-3 sm:pt-16" aria-hidden="true">
                    <div className="relative h-px w-full overflow-hidden sm:h-px">
                      <div className={`absolute inset-0 ${online ? 'wire-flow' : 'bg-clay/50'}`} />
                    </div>
                    <span className={`font-mono text-[0.72rem] ${online ? 'text-sage-ink' : 'text-clay'}`}>{online ? 'online' : 'offline'}</span>
                  </div>

                  {/* The server */}
                  <div>
                    <div className="flex items-center gap-2 text-[0.85rem] font-semibold text-ink">
                      <HardDrives size={18} aria-hidden="true" /> Your server
                    </div>
                    <p className="tabular mt-1 text-[0.78rem] text-muted">{synced} {synced === 1 ? 'block' : 'blocks'} of work received</p>
                    <ul className="mt-4 min-h-[13.5rem] space-y-2 rounded-2xl bg-gold/[0.12] p-2.5 shadow-[inset_0_0_0_1px_rgba(207,148,36,0.18)]">
                      <AnimatePresence initial={false}>
                        {server.map((it) => (
                          <Pill key={it.id} item={it} />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </div>
                </div>
              </LayoutGroup>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5">
                <p className="text-[0.92rem] text-muted" aria-live="polite">
                  {online
                    ? queue.length
                      ? 'Back online. Catching up.'
                      : 'Online. Work uploads as it happens.'
                    : 'Offline. Still recording on the computer.'}
                </p>
                <button
                  type="button"
                  onClick={() => setOnline((o) => !o)}
                  aria-pressed={!online}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.92rem] font-semibold transition-[background-color,box-shadow,transform] duration-500 ease-silk active:scale-[0.98] ${
                    online
                      ? 'bg-cream text-night hover:bg-white'
                      : 'bg-gold text-night shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_0_1px_rgba(176,124,24,0.35)] hover:bg-[#EBC870]'
                  }`}
                >
                  {online ? <Plugs size={18} aria-hidden="true" /> : <PlugsConnected size={18} aria-hidden="true" />}
                  {online ? 'Unplug' : 'Plug back in'}
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
