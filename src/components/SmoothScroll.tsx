'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** The page header's height: anchor jumps stop just below it. */
const HEADER_OFFSET = -88;

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Jumps to an in-page anchor ("#demo"), smoothly when Lenis runs. */
export function scrollToHash(hash: string): void {
  const target = document.querySelector(hash);
  if (!target) return;
  if (window.__lenis) window.__lenis.scrollTo(target as HTMLElement, { offset: HEADER_OFFSET, duration: 1.4 });
  else target.scrollIntoView({ behavior: 'auto', block: 'start' });
  history.replaceState(null, '', hash);
}

/**
 * Weighted, smooth scrolling (Lenis) driven by GSAP's ticker, so scroll-linked scenes (ScrollTrigger) and the
 * scroll position never drift apart. Off for people who ask for reduced motion: they get native scrolling.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      e.preventDefault();
      scrollToHash(hash);
      // Move focus to the section for keyboard and screen-reader users.
      const target = document.querySelector<HTMLElement>(hash);
      if (target) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onClick);

    if (reduce) return () => document.removeEventListener('click', onClick);

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
