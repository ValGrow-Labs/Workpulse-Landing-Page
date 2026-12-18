"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CalendarCheck,
  Database,
  FileArrowDown,
  Power,
  Timer,
  WifiSlash,
  type Icon,
} from "@phosphor-icons/react";
import SceneMark from "@/components/SceneMark";

gsap.registerPlugin(ScrollTrigger);

const PANELS: {
  big: string;
  line: string;
  tone: "gold" | "oxide" | "cobalt" | "moss" | "cream" | "plum";
  icon: Icon;
}[] = [
  {
    big: "Always on",
    line: "Starts with the computer and runs quietly in the background. Nobody has to remember anything.",
    tone: "gold",
    icon: Power,
  },
  {
    big: "5 s",
    line: "How often it notes which window is in front.",
    tone: "oxide",
    icon: Timer,
  },
  {
    big: "Offline",
    line: "Keeps recording without a connection, then catches up.",
    tone: "cobalt",
    icon: WifiSlash,
  },
  {
    big: "Yours",
    line: "Each company gets its own WorkPulse server. Your data never sits next to anyone else’s.",
    tone: "moss",
    icon: Database,
  },
  {
    big: "Monday",
    line: "Last week’s timesheet sends itself for approval, first thing every Monday.",
    tone: "cream",
    icon: CalendarCheck,
  },
  {
    big: "Excel, PDF",
    line: "Exports for billing and payroll, ready to send.",
    tone: "plum",
    icon: FileArrowDown,
  },
];

const TONE: Record<(typeof PANELS)[number]["tone"], string> = {
  gold: "bg-gold text-night",
  oxide: "bg-oxide text-cream",
  cobalt: "bg-cobalt text-cream",
  moss: "bg-[#3E4A2B] text-cream",
  cream: "bg-cream text-night",
  plum: "bg-plum text-cream",
};

/**
 * The numbers, in huge type, passing sideways while the section holds still (wide screens). Phones get the same
 * panels stacked, and reduced motion gets them in a two-column grid.
 */
export default function Claims() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrap.current;
    const t = track.current;
    if (!w || !t) return;
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const distance = () => t.scrollWidth - window.innerWidth;
        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: w,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-claim-big]", t).forEach((el) => {
          gsap.fromTo(
            el,
            { fontVariationSettings: "'wdth' 70" },
            {
              fontVariationSettings: "'wdth' 118",
              ease: "none",
              scrollTrigger: {
                trigger: w,
                start: "top top",
                end: () => `+=${distance()}`,
                scrub: 1,
              },
            },
          );
        });
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <div className="relative">
      {/* Outside the pinned section, so it spans the space the pin adds. */}
      <SceneMark look="ember" />
      <section
        ref={wrap}
        aria-labelledby="claims-title"
        className="relative overflow-hidden"
      >
        <h2 id="claims-title" className="sr-only">
          WorkPulse in numbers
        </h2>
        <div
          ref={track}
          className="flex flex-col gap-4 px-5 py-20 md:motion-reduce:mx-auto md:motion-reduce:grid md:motion-reduce:max-w-page md:motion-reduce:grid-cols-2 md:motion-reduce:px-8 md:motion-safe:h-[100dvh] md:motion-safe:w-max md:motion-safe:flex-row md:motion-safe:items-center md:motion-safe:gap-6 md:motion-safe:px-[8vw] md:motion-safe:py-0"
        >
          {PANELS.map((p) => (
            <article
              key={p.big}
              className={`flex min-h-[19rem] flex-col justify-between gap-10 overflow-hidden rounded-[2rem] p-7 sm:p-10 md:motion-safe:h-[72dvh] md:motion-safe:w-[62vw] md:motion-safe:max-w-[56rem] ${TONE[p.tone]}`}
            >
              <p
                data-claim-big
                className="whitespace-nowrap text-[clamp(3.2rem,9vw,10rem)] md:motion-reduce:text-[clamp(3rem,5.6vw,6.5rem)] font-extrabold leading-[0.85] tracking-[-0.06em]"
                style={{ fontVariationSettings: "'wdth' 100" }}
              >
                {p.big}
              </p>
              <div className="flex items-end justify-between gap-6">
                <p className="max-w-[26rem] text-pretty text-[1.15rem] font-medium leading-snug sm:text-[1.3rem]">
                  {p.line}
                </p>
                <p.icon
                  aria-hidden
                  weight="thin"
                  className="size-16 shrink-0 opacity-70 sm:size-28 md:size-36"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
