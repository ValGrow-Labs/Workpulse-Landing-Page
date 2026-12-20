'use client';

import PillButton from './PillButton';
import KineticText from './KineticText';
import PlayInView from './PlayInView';
import TimeOnPage from './TimeOnPage';
import Reveal from './Reveal';
import { demoHref, site } from '@/lib/site';
import SceneMark from '@/components/SceneMark';

/** What a visitor can expect after pressing the button: a real sequence, so it is numbered. */
const NEXT = [
  { title: 'A short call', body: 'We show WorkPulse on examples from your kind of work, and what it costs for a team your size.' },
  { title: 'A pilot on a few computers', body: 'Your project list goes in, and you see real hours land on real projects.' },
  { title: 'Every computer, in minutes', body: 'Installing takes a couple of minutes per computer, on Windows, macOS or Linux. After that it updates itself.' },
];

export default function DemoSection() {
  return (
    <section id="demo" className="relative z-10 pb-28 pt-28 sm:pb-36 sm:pt-40">
      <SceneMark look="gold" />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <TimeOnPage />
        <PlayInView className="mt-10">
          <h2
            aria-label="See it on your own kind of work."
            className="text-[clamp(2.8rem,8.6vw,9.4rem)] font-extrabold leading-[0.88] tracking-[-0.055em] t-ink"
          >
            <KineticText lines={['See it on your', 'own kind of work.']} stagger={0.02} />
          </h2>
        </PlayInView>
      </div>
      <div className="relative mx-auto mt-16 grid max-w-page gap-14 px-5 sm:mt-24 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        <Reveal>
          <p className="max-w-[30rem] text-pretty text-[1.1rem] t-muted">
            A short call with the people who build WorkPulse. Bring a project list, or a few file and folder names, and
            we&apos;ll show you where the hours would land.
          </p>
          <h3 className="mt-12 text-[0.95rem] font-semibold t-ink">What happens next</h3>
          <ol className="mt-5 space-y-6">
            {NEXT.map((n, i) => (
              <li key={n.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-4">
                <span className="narrow tabular flex h-9 w-9 items-center justify-center rounded-full bg-night text-[0.95rem] font-bold text-gold">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold t-ink">{n.title}</p>
                  <p className="mt-1 text-pretty t-muted">{n.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="bezel">
            <div className="bezel-core relative flex min-h-[22rem] flex-col items-start justify-center p-6 sm:p-10" style={{ background: '#14213D' }}>
              <h3 className="wide text-[2rem] font-bold tracking-[-0.03em] text-ink">Book a demo on WhatsApp</h3>
              <p className="mt-3 max-w-[30rem] text-pretty text-muted">
                Send us a message and we&apos;ll find a time that suits you.
              </p>
              <PillButton href={demoHref} className="mt-8 w-full sm:w-auto">
                Book a demo
              </PillButton>
              <p className="tabular mt-5 text-[0.88rem] text-muted">WhatsApp {site.whatsapp}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
