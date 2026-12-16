"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LOOKS, type LookName } from "@/lib/scenes";

gsap.registerPlugin(ScrollTrigger);

/**
 * The light behind the whole page: one fixed stage whose colour, glows, blueprint grid and edge light ease from
 * chapter to chapter, so scrolling feels like moving between scenes rather than down a page. It also keeps a
 * thin progress line on the right edge, and tells the fixed chrome whether the current chapter is dark or light.
 */
export default function SceneBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const rail = railRef.current;
    if (!el || !rail) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const root = document.documentElement;
    let current: LookName | null = null;

    const apply = (name: LookName, instant = false) => {
      if (name === current) return;
      current = name;
      const L = LOOKS[name];
      root.dataset.tone = L.tone;
      // The page root gets the colour too, so the chrome can fade into the chapter behind it.
      gsap.to([el, root], {
        "--bg": L.base,
        "--ga": L.glowA,
        "--gb": L.glowB,
        "--grid": L.grid,
        "--aura": L.aura,
        duration: instant || reduce ? 0 : 1.1,
        ease: "power2.inOut",
        overwrite: true,
      });
    };

    // Built after every chapter has set up its own scroll scenes (pinned ones add space to the page), so the
    // marks are measured on the final layout.
    let triggers: ScrollTrigger[] = [];
    let progress: ScrollTrigger | null = null;
    const init = () => {
      const marks = Array.from(
        document.querySelectorAll<HTMLElement>("[data-scene]"),
      );
      triggers = marks.map((m) =>
        ScrollTrigger.create({
          trigger: m,
          start: "top 55%",
          end: "bottom 55%",
          refreshPriority: -1,
          onToggle: (self) =>
            self.isActive && apply(m.dataset.scene as LookName),
        }),
      );
      const first = marks[0]?.dataset.scene as LookName | undefined;
      apply(first ?? "ember", true);
      ScrollTrigger.refresh();
      const active = triggers.find((t) => t.isActive);
      if (active)
        apply((active.trigger as HTMLElement).dataset.scene as LookName, true);

      progress = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) =>
          rail.style.setProperty("--p", self.progress.toFixed(4)),
      });
    };
    const timer = window.setTimeout(init, 0);

    return () => {
      window.clearTimeout(timer);
      triggers.forEach((t) => t.kill());
      progress?.kill();
    };
  }, []);

  return (
    <>
      <div
        ref={ref}
        aria-hidden="true"
        className="scene-backdrop pointer-events-none fixed inset-0 -z-10"
        style={
          {
            "--bg": "#0F2A55",
            "--ga": "rgba(0,0,0,0)",
            "--gb": "rgba(0,0,0,0)",
            "--grid": 1,
            "--aura": 0,
          } as React.CSSProperties
        }
      >
        <div className="absolute inset-0" style={{ background: "var(--bg)" }} />
        <div
          className="scene-grid absolute inset-0"
          style={{ opacity: "var(--grid)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 85% at 0% 100%, var(--ga), transparent 62%), radial-gradient(70% 60% at 100% 0%, var(--gb), transparent 60%)",
          }}
        />
        <div
          className="scene-aura absolute inset-0"
          style={{ opacity: "var(--aura)" }}
        />
        <div className="scene-grain absolute inset-0" />
      </div>
      <div
        ref={railRef}
        aria-hidden="true"
        className="scene-rail pointer-events-none fixed right-3 top-1/2 z-40 hidden h-[34vh] w-[3px] -translate-y-1/2 rounded-full sm:block"
      >
        <span className="absolute inset-x-0 top-0 block rounded-full" />
      </div>
    </>
  );
}
