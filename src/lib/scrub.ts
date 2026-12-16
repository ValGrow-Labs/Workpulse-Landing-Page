'use client';

import { useEffect, type RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Ties a timeline to a tall chapter: the timeline runs from 0 to 1 while the chapter's sticky scene is held on
 * screen (chapter top at the top of the screen to chapter bottom at the bottom). `build` adds the tweens, laid
 * out on a 0-1 time line. With reduced motion the timeline jumps to `still` (default: the end) and stays there.
 */
export function useScrub(
  ref: RefObject<HTMLElement>,
  build: (tl: gsap.core.Timeline, el: HTMLElement) => void,
  opts: { still?: number; onUpdate?: (p: number) => void } = {}
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      build(tl, el);
      // Pad the timeline to exactly 1 so positions read as fractions of the chapter.
      if (tl.duration() < 1) tl.set({}, {}, 1);
      if (reduce) {
        tl.progress(opts.still ?? 1);
        opts.onUpdate?.(opts.still ?? 1);
        return;
      }
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.7,
        animation: tl,
        onUpdate: (self) => opts.onUpdate?.(self.progress),
      });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
