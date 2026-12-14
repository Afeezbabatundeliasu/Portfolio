"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useReducedMotion } from "@/hooks/use-media-query";

// "Gold grid reveal": a faint dot grid over the page; dots near the mouse light up gold.
// Only on devices with a mouse, and off when the visitor asks for reduced motion.
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = finePointer && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      // rAF: at most one style update per screen refresh
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--x", `${e.clientX}px`);
        el.style.setProperty("--y", `${e.clientY}px`);
        el.style.setProperty("--on", "1");
      });
    };
    const onLeave = () => el.style.setProperty("--on", "0");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [enabled]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
      style={{ ["--x" as string]: "70vw", ["--y" as string]: "35vh", ["--on" as string]: "0" }}
    >
      {/* Base grid: always visible, very faint */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(233,242,236,.06) 1px, transparent 1.5px)",
          backgroundSize: "24px 24px",
        }}
      />
      {enabled && (
        <>
          {/* Soft green glow under the cursor */}
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: "var(--on)",
              background: "radial-gradient(520px circle at var(--x) var(--y), rgba(46,140,98,.15), transparent 70%)",
            }}
          />
          {/* Gold dots, masked to a circle around the cursor */}
          <div
            className="absolute inset-0 transition-opacity duration-500"
            style={{
              opacity: "var(--on)",
              backgroundImage: "radial-gradient(rgba(227,196,111,.95) 1.3px, transparent 1.8px)",
              backgroundSize: "24px 24px",
              WebkitMaskImage:
                "radial-gradient(200px circle at var(--x) var(--y), #000 0%, rgba(0,0,0,.35) 45%, transparent 100%)",
              maskImage:
                "radial-gradient(200px circle at var(--x) var(--y), #000 0%, rgba(0,0,0,.35) 45%, transparent 100%)",
            }}
          />
        </>
      )}
    </div>
  );
}
