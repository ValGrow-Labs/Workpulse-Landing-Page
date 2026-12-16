import PoseMark from '../PoseMark';
import Reveal from '../Reveal';
import SceneMark from '@/components/SceneMark';

const ROLES = [
  { role: 'Employees', line: 'Nothing to start, stop or fill in. They can check their own week before it goes in.' },
  { role: 'Managers', line: 'Approve a team member’s week, or return it to be fixed.' },
  { role: 'Directors', line: 'Hours and budgets per project, without minute-by-minute detail.' },
  { role: 'Admins and finance', line: 'Projects, rules and categories set up once. Excel and PDF exports for billing and payroll.' },
];

/** Who gets what, as a list beside the floating core. */
export default function Roles() {
  return (
    <section aria-labelledby="roles-title" className="relative py-28 sm:py-40">
      <SceneMark look="cream" />
      <PoseMark name="gone" at={0} />
      <PoseMark name="roles" at={0.5} />
      <PoseMark name="gone" at={1} />
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <div className="land:max-w-[56%]">
          <Reveal>
            <h2 id="roles-title" className="wide text-balance text-[clamp(2.4rem,5vw,4.8rem)] font-extrabold leading-[0.92] tracking-[-0.045em] t-ink">
              Everyone gets the part they need.
            </h2>
          </Reveal>
          <ul className="mt-12">
            {ROLES.map((r, i) => (
              <Reveal
                as="li"
                key={r.role}
                delay={i * 0.06}
                y={30}
                className="group grid gap-2 border-t t-line py-7 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8"
              >
                  <span className="wide text-[1.6rem] font-extrabold leading-tight tracking-[-0.035em] t-ink transition-transform duration-700 ease-silk group-hover:translate-x-2">
                    {r.role}
                  </span>
                  <span className="text-pretty text-[1.08rem] t-muted sm:pt-1.5">{r.line}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
