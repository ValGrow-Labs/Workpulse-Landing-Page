/**
 * A zero-height marker: when it reaches the middle of the screen, the WorkPulse core is in pose `name`.
 * `only` limits it to the side-by-side ('wide') or stacked ('narrow') layout. The parent must be positioned.
 */
export default function PoseMark({ name, at = 0, only }: { name: string; at?: number; only?: 'wide' | 'narrow' }) {
  return (
    <i
      data-pose={name}
      data-pose-only={only}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 block h-0 w-0"
      style={{ top: `${at * 100}%` }}
    />
  );
}
