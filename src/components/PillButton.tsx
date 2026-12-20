'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

type Variant = 'gold' | 'ghost' | 'dark';

/** The arrow inside its own small circle: the button within the button. */
function Arrow({ variant }: { variant: Variant }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full transition-transform duration-500 ease-silk group-hover:-translate-y-px group-hover:translate-x-0.5 group-hover:scale-105 ${
        variant === 'gold' ? 'bg-night text-gold' : variant === 'dark' ? 'bg-gold text-night' : 'bg-white/10 text-ink'
      }`}
    >
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 ease-silk group-hover:translate-x-[150%] group-hover:-translate-y-[150%]">
        <path d="M4.5 11.5l7-7M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 16 16" className="absolute h-3.5 w-3.5 -translate-x-[150%] translate-y-[150%] transition-transform duration-500 ease-silk group-hover:translate-x-0 group-hover:translate-y-0">
        <path d="M4.5 11.5l7-7M6 4.5h5.5V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const STYLES: Record<Variant, string> = {
  gold: 'bg-gold text-night shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_0_0_1px_rgba(176,124,24,0.35),0_14px_40px_-12px_rgba(226,182,78,0.75)] hover:bg-[#EBC870]',
  ghost: 'bg-white/[0.06] text-ink shadow-[inset_0_0_0_1px_rgba(244,238,226,0.22)] backdrop-blur-sm hover:bg-white/[0.12]',
  dark: 'bg-night text-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_34px_-14px_rgba(20,33,61,0.7)] hover:bg-[#1E2F55]',
};

/**
 * A pill that leans toward the cursor and springs back, with its arrow in a nested circle.
 * Mouse only; still for reduced motion.
 */
export default function PillButton({
  href,
  children,
  variant = 'gold',
  className = '',
  type,
  disabled,
  onClick,
  arrow = true,
}: {
  href?: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  onClick?: () => void;
  arrow?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.5 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.5 });

  const move = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.4);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  const cls = `group relative inline-flex select-none items-center justify-between gap-4 rounded-full py-1.5 pl-6 text-[0.98rem] font-semibold transition-colors duration-500 ease-silk active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
    arrow ? 'pr-1.5' : 'pr-6 py-3'
  } ${STYLES[variant]} ${className}`;
  const inner = (
    <>
      <span className="semiwide relative">{children}</span>
      {arrow && <Arrow variant={variant} />}
    </>
  );

  if (href) {
    return (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        // Off-site links (WhatsApp) open in a new tab.
        {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        onClick={onClick} className={cls} style={{ x, y }} onPointerMove={move} onPointerLeave={leave}>
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type ?? 'button'}
      disabled={disabled}
      onClick={onClick}
      className={cls}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {inner}
    </motion.button>
  );
}
