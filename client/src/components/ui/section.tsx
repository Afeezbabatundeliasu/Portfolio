import type { ReactNode } from "react";

// Each section gets a heading that sticks to the top on phones (like the design),
// and is visually hidden on desktop where the sidebar nav names it.
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-label={title} className="mb-16 scroll-mt-16 md:mb-24 lg:mb-32 lg:scroll-mt-24">
      <div className="sticky top-0 z-20 -mx-6 mb-6 bg-forest-900/80 px-6 py-4 backdrop-blur md:-mx-12 md:px-12 lg:sr-only">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-mist-100">{title}</h2>
      </div>
      {children}
    </section>
  );
}

// "View full résumé →" style link; the arrow nudges right on hover.
export function ArrowLink({ href, children, external = false }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      className="group mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-mist-100 hover:text-gold-400"
    >
      <span className="border-b border-transparent pb-px transition group-hover:border-gold-400">{children}</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="#E3C46F" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </a>
  );
}
