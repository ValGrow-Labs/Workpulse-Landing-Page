'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Logo from './Logo';
import { demoHref, navLinks } from '@/lib/site';

const EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Minimal chrome over the scenes: the mark on the left, the chapters and "Book a demo" on the right. The ink
 * follows the chapter (cream on dark, near-black on light) and the chapter you are in is underlined.
 * On small screens the links open as a full-screen sheet.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('#top');

  useEffect(() => {
    const ids = navLinks.map((l) => l.href);
    const els = ids.map((h) => document.querySelector<HTMLElement>(h)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`));
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      window.__lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <header className="chrome pointer-events-none fixed inset-x-0 top-0 z-50">
      <div style={{ animationDelay: '0.1s' }} className="k-drop flex items-center justify-between gap-4 px-5 pt-4 sm:px-8 sm:pt-6">
        <a href="#top" aria-label="WorkPulse, back to top" className="pointer-events-auto shrink-0 rounded-lg" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <div className="pointer-events-auto flex items-center gap-2 sm:gap-5">
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                aria-current={active === l.href ? 'true' : undefined}
                className="group relative px-2.5 py-2 text-[0.84rem] font-medium opacity-75 transition-opacity duration-500 ease-silk hover:opacity-100 aria-[current]:opacity-100"
              >
                {l.label}
                <span className="absolute inset-x-2.5 bottom-1 h-px origin-left scale-x-0 bg-current transition-transform duration-500 ease-silk group-hover:scale-x-100 group-aria-[current]:scale-x-100" />
              </a>
            ))}
          </nav>
          <a
            href={demoHref}
            target="_blank"
            rel="noopener noreferrer"
            className="semiwide hidden rounded-full bg-gold px-5 py-2.5 text-[0.88rem] font-semibold text-night shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_30px_-12px_rgba(226,182,78,0.8)] transition-[background-color,transform] duration-500 ease-silk hover:bg-[#EBC870] active:scale-[0.98] sm:inline-block"
          >
            Book a demo
          </a>
          <button
            type="button"
            className="relative flex h-11 w-11 items-center justify-center rounded-full lg:hidden"
            style={{ boxShadow: 'inset 0 0 0 1px color-mix(in srgb, currentColor 30%, transparent)' }}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={`absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-500 ease-silk ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
            <span className={`absolute h-[1.5px] w-5 rounded-full bg-current transition-transform duration-500 ease-silk ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="pointer-events-auto fixed inset-0 -z-10 flex flex-col justify-between bg-[#0F2A55]/95 px-6 pb-10 pt-28 text-ink backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.35, delay: 0.1 } }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <nav aria-label="Mobile">
              <ul className="space-y-1">
                {navLinks.map((l, i) => (
                  <li key={l.href} className="overflow-hidden">
                    <motion.a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="wide block py-2 text-[2.4rem] font-bold leading-tight tracking-[-0.04em]"
                      initial={{ y: '110%', opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: '-60%', opacity: 0, transition: { duration: 0.25 } }}
                      transition={{ duration: 0.8, delay: 0.08 + i * 0.06, ease: EASE }}
                    >
                      {l.label}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.a
              href={demoHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="semiwide self-start rounded-full bg-gold px-7 py-3.5 text-[1.05rem] font-semibold text-night"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            >
              Book a demo
            </motion.a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
