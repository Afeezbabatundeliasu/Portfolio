"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-media-query";

// Thumbnail that cycles through a project's screenshots while its card is hovered
// (e.g. home → product → checkout). Images should be 16:10.
export function ProjectSlideshow({ images, title }: { images: string[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const card = ref.current?.closest("[data-card]");
    if (!card || images.length < 2 || reduced) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      setIndex(1);
      timer = setInterval(() => setIndex((n) => (n + 1) % images.length), 1200);
    };
    const stop = () => {
      clearInterval(timer);
      setIndex(0);
    };
    card.addEventListener("mouseenter", start);
    card.addEventListener("mouseleave", stop);
    return () => {
      stop();
      card.removeEventListener("mouseenter", start);
      card.removeEventListener("mouseleave", stop);
    };
  }, [images.length, reduced]);

  return (
    <div
      ref={ref}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-mist-100/15 bg-forest-800 transition group-hover:border-gold-400/40"
    >
      {images.length === 0 ? (
        // No screenshots yet: show the project's initials
        <div className="flex h-full items-center justify-center font-display text-2xl font-bold text-mist-500">
          {title
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 3)}
        </div>
      ) : (
        images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={i === 0 ? `Screenshot of ${title}` : ""}
            fill
            sizes="(min-width: 1024px) 200px, (min-width: 640px) 25vw, 100vw"
            className={`object-cover transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
          />
        ))
      )}
    </div>
  );
}
