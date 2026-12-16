/** The WorkPulse mark: a single beat of the trace inside a rounded square, then the wordmark. */
export function PulseMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="#1A1712" stroke="#3A3326" />
      <path
        d="M5 17.5h6l2.2-6.5 3.6 12 2.6-8.5 1.6 3h6"
        fill="none"
        stroke="#E2B64E"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ withCompany = false }: { withCompany?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <PulseMark />
      <span className="flex flex-col leading-none">
        <span className="semiwide text-[1.15rem] font-bold tracking-[-0.02em]">WorkPulse</span>
        {withCompany && <span className="mt-1 text-[0.72rem] opacity-70">by ValGrow Labs</span>}
      </span>
    </span>
  );
}
