import { FilePdf, FolderOpen, MicrosoftExcelLogo, MicrosoftOutlookLogo, MicrosoftPowerpointLogo, MicrosoftTeamsLogo, MicrosoftWordLogo } from '@phosphor-icons/react/dist/ssr';
import Reveal from '../Reveal';
import SceneMark from '@/components/SceneMark';

const APPS = [
  { name: 'Excel', icon: MicrosoftExcelLogo, note: 'The file’s name and folder.' },
  { name: 'Word', icon: MicrosoftWordLogo, note: 'The file’s name and folder.' },
  { name: 'PowerPoint', icon: MicrosoftPowerpointLogo, note: 'The file’s name and folder.' },
  { name: 'PDF files', icon: FilePdf, note: 'The file’s name and folder.' },
  { name: 'Teams', icon: MicrosoftTeamsLogo, note: 'The name of the meeting.' },
  { name: 'Outlook', icon: MicrosoftOutlookLogo, note: 'Counted as Email & admin.' },
  { name: 'Your folders', icon: FolderOpen, note: 'Explorer, Finder or Files: the folder you are in.' },
];

/** Works with what is already on the PC: each app on its own little pedestal, with what WorkPulse reads from it. */
export default function Apps() {
  return (
    <section aria-labelledby="apps-title" className="relative py-28 sm:py-40">
      <SceneMark look="ember" />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <Reveal>
          <h2 id="apps-title" className="wide max-w-[18ch] text-balance text-[clamp(2.4rem,5vw,4.8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
            Works with what&rsquo;s already on the computer.
          </h2>
          <p className="mt-6 max-w-[34rem] text-pretty text-[1.1rem] text-muted">Nobody changes how they work. WorkPulse reads what each app already shows.</p>
        </Reveal>

        <ul className="-mx-5 mt-16 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:gap-4 lg:overflow-visible lg:px-0">
          {APPS.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal
                as="li"
                key={a.name}
                delay={i * 0.05}
                y={40}
                className="group flex w-[11rem] shrink-0 snap-start flex-col items-center text-center lg:w-auto"
              >
                  <div className="relative flex aspect-square w-full max-w-[9.5rem] items-center justify-center rounded-full bg-white/[0.12] shadow-[inset_0_0_0_6px_#FBF3DC,inset_0_0_0_7px_rgba(207,148,36,0.55),0_26px_40px_-26px_rgba(0,0,0,0.83)] transition-transform duration-700 ease-silk group-hover:-translate-y-2 group-hover:rotate-[-4deg]">
                    <Icon size={44} weight="regular" className="text-ink transition-colors duration-500 group-hover:text-gold-ink" aria-hidden="true" />
                  </div>
                  <h3 className="semiwide mt-5 text-[1.05rem] font-bold text-ink">{a.name}</h3>
                  <p className="mt-1.5 text-pretty text-[0.86rem] leading-snug text-muted">{a.note}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
