import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, GitHubIcon } from "@/components/icons";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Project archive" };
export const revalidate = 600;

// Every project, newest first, as a table (like brittanychiang.com/archive).
export default async function Archive() {
  const { profile, projects } = await getContent();

  return (
    <div className="mx-auto min-h-screen max-w-screen-xl px-6 py-12 md:px-12 md:py-20 lg:px-24 lg:py-24">
      <Link href="/" className="group inline-flex min-h-11 items-center gap-2 font-semibold text-gold-400">
        <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">←</span>
        {profile.name}
      </Link>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-mist-100 sm:text-5xl">All projects</h1>

      {projects.length === 0 ? (
        <p className="mt-12">No projects yet. Add one in Supabase → Table Editor → projects.</p>
      ) : (
        <table className="mt-12 w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 border-b border-mist-100/10 bg-forest-900/80 backdrop-blur">
            <tr className="text-sm font-semibold text-mist-100">
              <th scope="col" className="py-4 pr-8">Year</th>
              <th scope="col" className="py-4 pr-8">Project</th>
              <th scope="col" className="hidden py-4 pr-8 lg:table-cell">Built for</th>
              <th scope="col" className="hidden py-4 pr-8 lg:table-cell">Built with</th>
              <th scope="col" className="hidden py-4 pr-8 sm:table-cell">Link</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b border-mist-100/10 last:border-none">
                <td className="py-4 pr-4 align-top text-sm">{p.year}</td>
                <td className="py-4 pr-4 align-top font-semibold leading-snug text-mist-100">
                  {/* on phones the title itself is the link */}
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-baseline gap-1 hover:text-gold-400 sm:hidden">
                      {p.title} <ArrowUpRight className="size-3.5" />
                    </a>
                  ) : null}
                  <span className={p.url ? "hidden sm:inline" : ""}>{p.title}</span>
                </td>
                <td className="hidden py-4 pr-4 align-top text-sm lg:table-cell">{p.builtFor ?? "—"}</td>
                <td className="hidden py-4 pr-4 align-top lg:table-cell">
                  <ul className="flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <li key={t} className="rounded-full bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-400">{t}</li>
                    ))}
                  </ul>
                </td>
                <td className="hidden py-4 align-top text-sm sm:table-cell">
                  <div className="flex flex-col gap-1.5">
                    {p.url && (
                      <a href={p.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-baseline gap-1 hover:text-gold-400">
                        {p.url.replace(/^https?:\/\/(www\.)?/, "")}
                        <ArrowUpRight className="size-3" />
                      </a>
                    )}
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noreferrer noopener" aria-label={`${p.title} source code on GitHub`} className="inline-flex items-center gap-1.5 hover:text-gold-400">
                        <GitHubIcon className="size-3.5" />
                        GitHub
                      </a>
                    )}
                    {!p.url && !p.repoUrl && "—"}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
