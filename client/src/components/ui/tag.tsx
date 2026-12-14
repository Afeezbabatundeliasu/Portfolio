export function TagList({ tags, label }: { tags: string[]; label: string }) {
  if (!tags.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label={label}>
      {tags.map((t) => (
        <li key={t} className="rounded-full bg-gold-400/10 px-3 py-1 text-xs font-semibold leading-5 text-gold-400">
          {t}
        </li>
      ))}
    </ul>
  );
}
