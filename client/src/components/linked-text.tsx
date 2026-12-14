import type { ReactNode } from "react";

type LinkTarget = { title: string; url: string | null };

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Turns project names inside plain text (e.g. "FBI Collections", "TaskDuty") into links to the live site.
// Works for any project added in Supabase: no code change needed when a new one is mentioned.
export function LinkedText({ text, links }: { text: string; links: LinkTarget[] }) {
  const targets = links.filter((l): l is { title: string; url: string } => !!l.url && l.title.trim().length > 0);
  if (targets.length === 0) return <>{text}</>;

  // Longest names first, so "FBI Collections Ltd" would win over "FBI Collections".
  const byTitle = new Map(targets.map((t) => [t.title.toLowerCase(), t]));
  const pattern = new RegExp(
    `\\b(${[...byTitle.values()].sort((a, b) => b.title.length - a.title.length).map((t) => escapeRegExp(t.title)).join("|")})\\b`,
    "gi",
  );

  const out: ReactNode[] = [];
  const linked = new Set<string>();
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const name = match[0];
    const key = name.toLowerCase();
    const target = byTitle.get(key);
    const start = match.index ?? 0;
    if (!target || linked.has(key)) continue; // link each project once per paragraph
    linked.add(key);
    out.push(text.slice(last, start));
    out.push(
      <a
        key={`${key}-${start}`}
        href={target.url}
        target="_blank"
        rel="noreferrer noopener"
        className="font-semibold text-mist-100 underline decoration-gold-400/40 underline-offset-4 transition-colors hover:text-gold-400 hover:decoration-gold-400"
      >
        {name}
      </a>,
    );
    last = start + name.length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}
