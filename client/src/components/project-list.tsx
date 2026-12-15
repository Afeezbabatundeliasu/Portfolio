import type { Project } from "@/lib/content";
import { ArrowUpRight, GitHubIcon } from "./icons";
import { ProjectSlideshow } from "./project-slideshow";
import { Reveal } from "./reveal";
import { TagList } from "./ui/tag";

export function ProjectList({ items }: { items: Project[] }) {
  return (
    <ul className="dim-list flex flex-col gap-4">
      {items.map((p, i) => (
        <li key={p.id} className="dim-item">
          <Reveal delay={i * 90}>
            <div
              data-card
              className="group relative grid gap-4 rounded-xl transition sm:grid-cols-8 sm:gap-6 lg:-mx-6 lg:p-6 lg:hover:bg-mist-100/[0.04] lg:hover:shadow-[inset_0_1px_0_rgba(227,196,111,0.18)]"
            >
              <div className="sm:col-span-6 sm:order-2">
                <h3 className="font-semibold leading-snug text-mist-100">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer noopener" aria-label={`${p.title} (opens in a new tab)`} className="inline-flex items-baseline gap-1 transition-colors group-hover:text-gold-400">
                      <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded-xl lg:-inset-x-6 lg:block" />
                      {p.title}
                      <ArrowUpRight className="size-3.5 translate-y-px transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed">{p.summary}</p>
                {p.repoUrl && (
                  // relative z-10 keeps this link clickable above the card's stretched link
                  <a
                    href={p.repoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={`${p.title} source code on GitHub (opens in a new tab)`}
                    className="relative z-10 mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-mist-100 transition-colors hover:text-gold-400"
                  >
                    <GitHubIcon className="size-4" />
                    View code
                  </a>
                )}
                <TagList tags={p.tags} label="Technologies used" />
              </div>
              <div className="sm:col-span-2 sm:order-1 sm:mt-1">
                <ProjectSlideshow images={p.images} title={p.title} offset={i * 900} />
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
