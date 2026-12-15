"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-media-query";

const HOLD = 3500; // how long each screenshot stays

// Thumbnail that slides through a project's screenshots on its own.
// Pauses while the card is hovered or focused, off screen, or when the visitor prefers reduced motion.
// Images should be 16:10. `offset` (ms) staggers the cards so they don't all move at once.
export function ProjectSlideshow({ images, title, offset = 0 }: { images: string[]; title: string; offset?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: -1 });
  const reduced = useReducedMotion();
  const count = images.length;

  useEffect(() => {
    const el = ref.current;
    const card = el?.closest<HTMLElement>("[data-card]");
    if (!el || !card || count < 2 || reduced) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let visible = false;
    let hovered = false;
    let focused = false;

    const next = () => {
      setSlide((s) => ({ current: (s.current + 1) % count, previous: s.current }));
      timer = setTimeout(next, HOLD);
    };
    const update = (wait = HOLD) => {
      clearTimeout(timer);
      if (visible && !hovered && !focused && !document.hidden) timer = setTimeout(next, wait);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update(HOLD + offset);
    });
    io.observe(el);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // a tap shouldn't leave it paused
      hovered = true;
      update();
    };
    const onLeave = () => {
      hovered = false;
      update();
    };
    const onFocus = (e: FocusEvent) => {
      focused = (e.target as HTMLElement).matches(":focus-visible"); // keyboard focus only
      update();
    };
    const onBlur = () => {
      focused = false;
      update();
    };
    const onVisibility = () => update();

    card.addEventListener("pointerenter", onEnter);
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("focusin", onFocus);
    card.addEventListener("focusout", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      card.removeEventListener("pointerenter", onEnter);
      card.removeEventListener("pointerleave", onLeave);
      card.removeEventListener("focusin", onFocus);
      card.removeEventListener("focusout", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [count, offset, reduced]);

  return (
    <div
      ref={ref}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-mist-100/15 bg-forest-800 transition group-hover:border-gold-400/40"
    >
      {count === 0 ? (
        // No screenshots yet: show the project's initials
        <div className="flex h-full items-center justify-center font-display text-2xl font-bold text-mist-500">
          {title
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 3)}
        </div>
      ) : (
        images.map((src, i) => {
          // the old slide leaves to the left while the new one comes in from the right; the rest wait on the right
          const state = i === current ? "translate-x-0" : i === previous ? "-translate-x-full" : "translate-x-full";
          const moving = i === current || i === previous;
          return (
            <Image
              key={src}
              src={src}
              alt={i === 0 ? `Screenshots of ${title}` : ""}
              fill
              unoptimized={src.startsWith("/")}
              sizes="(min-width: 1024px) 200px, (min-width: 640px) 25vw, 100vw"
              className={`object-cover object-top ease-[cubic-bezier(0.65,0,0.35,1)] ${state} ${moving ? "transition-transform duration-700" : "transition-none"}`}
            />
          );
        })
      )}
    </div>
  );
}
