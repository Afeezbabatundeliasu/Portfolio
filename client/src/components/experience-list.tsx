import type { Experience } from "@/lib/content";
import { ArrowUpRight } from "./icons";
import { Reveal } from "./reveal";
import { TagList } from "./ui/tag";

export function ExperienceList({ items }: { items: Experience[] }) {
  return (
    <ol className="dim-list flex flex-col gap-4">
      {items.map((job, i) => (
        <li key={job.id} className="dim-item">
          <Reveal delay={i * 90}>
            <div className="group relative grid gap-2 rounded-xl p-0 transition sm:grid-cols-8 sm:gap-6 lg:-mx-6 lg:p-6 lg:hover:bg-mist-100/[0.04] lg:hover:shadow-[inset_0_1px_0_rgba(227,196,111,0.18)]">
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-mist-500 sm:col-span-2">{job.period}</p>
              <div className="sm:col-span-6">
                <h3 className="font-semibold leading-snug text-mist-100">
                  {job.companyUrl ? (
                    <a href={job.companyUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-baseline gap-1 transition-colors group-hover:text-gold-400">
                      {/* stretched link: the whole card is clickable on desktop */}
                      <span className="absolute -inset-x-4 -inset-y-2.5 hidden rounded-xl lg:-inset-x-6 lg:block" />
                      {job.role} · {job.company}
                      <ArrowUpRight className="size-3.5 translate-y-px transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                  ) : (
                    <span className="transition-colors group-hover:text-gold-400">
                      {job.role} · {job.company}
                    </span>
                  )}
                </h3>
                <p className="mt-2 text-[15px] leading-relaxed">{job.summary}</p>
                <TagList tags={job.tags} label="Technologies used" />
              </div>
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}
