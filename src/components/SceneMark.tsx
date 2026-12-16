import type { LookName } from '@/lib/scenes';

/**
 * Marks a stretch of its (positioned) parent, from `from` to `to` of its height, as lit by `look`.
 * The backdrop switches to that look while the stretch crosses the middle of the screen.
 */
export default function SceneMark({ look, from = 0, to = 1 }: { look: LookName; from?: number; to?: number }) {
  return (
    <i
      data-scene={look}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 block"
      style={{ top: `${from * 100}%`, height: `${(to - from) * 100}%` }}
    />
  );
}
