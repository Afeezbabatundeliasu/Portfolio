"use client";

import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "reviews", label: "Reviews" },
  { id: "contact", label: "Contact" },
];

// Desktop nav: the line for the section in view grows and turns gold.
export function SectionNav({ showReviews }: { showReviews: boolean }) {
  const sections = SECTIONS.filter((s) => showReviews || s.id !== "reviews");
  const [active, setActive] = useState("about");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      // a thin band around the upper middle of the screen decides which section is "current"
      { rootMargin: "-35% 0px -60% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Sections" className="mt-16 hidden lg:block">
      <ul className="flex flex-col gap-1">
        {sections.map(({ id, label }) => {
          const on = active === id;
          return (
            <li key={id}>
              <a href={`#${id}`} aria-current={on ? "true" : undefined} className="group flex items-center gap-4 py-2.5">
                <span
                  className={`h-px transition-all duration-300 ease-out ${
                    on ? "w-16 bg-gold-400" : "w-8 bg-mist-700 group-hover:w-16 group-hover:bg-mist-100"
                  }`}
                />
                <span
                  className={`text-xs font-bold uppercase tracking-[0.14em] transition-colors ${
                    on ? "text-gold-400" : "text-mist-500 group-hover:text-mist-100"
                  }`}
                >
                  {label}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
