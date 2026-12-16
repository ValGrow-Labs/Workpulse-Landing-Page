'use client';

import { motion, useReducedMotion } from 'framer-motion';

/** A heavy, blurred rise into place the first time something scrolls into view. Use as="li" inside lists. */
export default function Reveal({
  children,
  delay = 0,
  className = '',
  y = 64,
  as = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
  as?: 'div' | 'li';
}) {
  const reduce = useReducedMotion();
  const C = as === 'li' ? motion.li : motion.div;
  return (
    <C
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </C>
  );
}
