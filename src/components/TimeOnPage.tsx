'use client';

import { useEffect, useState } from 'react';

const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m ? `${m} min ${r} s` : `${r} s`;
};

/** A live count of the visitor's own time on this page: the product's point, made on them. */
export default function TimeOnPage() {
  const [secs, setSecs] = useState<number | null>(null);
  useEffect(() => {
    const read = () => setSecs(Math.floor(performance.now() / 1000));
    read();
    const t = window.setInterval(read, 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <p className="semiwide max-w-[40rem] text-pretty text-[clamp(1.2rem,2vw,1.6rem)] font-semibold leading-snug tracking-[-0.015em] t-ink">
      You&rsquo;ve been on this page for{' '}
      <span className="narrow tabular font-mono font-medium t-gold">{secs === null ? 'a while' : fmt(secs)}</span>.{' '}
      <span className="t-muted">WorkPulse would already know which project that was.</span>
    </p>
  );
}
