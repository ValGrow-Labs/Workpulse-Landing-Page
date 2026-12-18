'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SceneMark from '@/components/SceneMark';

const QUESTIONS = [
  {
    q: 'Do employees have to do anything?',
    a: 'They sign in once when the app is installed. After that there is nothing to start, stop or fill in. They can look at their own hours and timesheet whenever they like.',
  },
  {
    q: 'How does WorkPulse know which project an hour belongs to?',
    a: 'It looks at the name of the meeting, the name of the file and the folder it is saved in, client names you add, and the folders your team has used for a project before. The first one that fits decides, so the same file always lands on the same project.',
  },
  {
    q: 'What about work that isn’t for a project?',
    a: 'Email and admin can go to categories you set up once per app, for everyone. Anything left can be assigned in a few clicks, once for the whole company, and WorkPulse remembers it. Optional AI matching can sort the rest.',
  },
  {
    q: 'Does it take screenshots or log keystrokes?',
    a: 'No. It records the app, the window title, the file and its folder, meetings and time away from the desk. Never screenshots, keystrokes, the webcam or audio.',
  },
  {
    q: 'Which computers does it run on?',
    a: 'The desktop app runs on Windows, macOS and Linux. Managers and staff use the dashboard in any modern browser, on a computer or a phone.',
  },
  {
    q: 'What happens when someone is offline?',
    a: 'WorkPulse keeps recording on the computer and sends everything once the connection is back. Nothing is lost.',
  },
  {
    q: 'How do we get started?',
    a: 'Book a demo. We show WorkPulse on examples from your kind of work, import your project list, and set up the rules with you. Installing the app takes a couple of minutes per computer.',
  },
];

function Item({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="group/q border-b border-ink/10">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 py-7 text-left"
        >
          <span className="semiwide text-[1.15rem] font-semibold tracking-[-0.015em] text-ink transition-transform duration-700 ease-silk group-hover/q:translate-x-2 sm:text-[1.45rem]">{q}</span>
          <span
            aria-hidden="true"
            className={`relative h-10 w-10 shrink-0 rounded-full transition-[background-color,box-shadow,transform] duration-500 ease-silk ${open ? 'rotate-180 bg-gold shadow-none' : 'shadow-[inset_0_0_0_1px_rgba(244,238,226,0.24)] group-hover/q:shadow-[inset_0_0_0_1px_rgba(226,182,78,0.7)]'}`}
          >
            <span className={`absolute inset-0 m-auto h-[1.5px] w-3 ${open ? 'bg-ink' : 'bg-ink'}`} />
            <motion.span
              className={`absolute inset-0 m-auto h-3 w-[1.5px] ${open ? 'bg-ink' : 'bg-ink'}`}
              animate={{ scaleY: open ? 0 : 1 }}
              transition={{ duration: 0.25 }}
            />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-[60ch] pb-8 text-pretty text-[1.05rem] text-muted">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="relative z-10 py-28 sm:py-40">
      <SceneMark look="ember" />
      <div className="mx-auto grid max-w-page gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-20">
        <h2 className="wide text-balance text-[clamp(2.2rem,4.4vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink lg:sticky lg:top-32 lg:self-start">
          Questions people ask first
        </h2>
        <ul className="border-t border-ink/10">
          {QUESTIONS.map((item, i) => (
            <Item key={item.q} {...item} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </ul>
      </div>
    </section>
  );
}
