import type { Review } from "@/lib/content";
import { Reveal } from "./reveal";
import { Stars } from "./stars";

export function ReviewList({ items }: { items: Review[] }) {
  if (!items.length) return <p className="leading-relaxed">No reviews yet. If we&apos;ve worked together, yours could be the first.</p>;
  return (
    <ul className="flex flex-col gap-10">
      {items.map((r) => (
        <li key={r.id}>
          <Reveal>
            <figure>
              <Stars rating={r.rating} />
              <blockquote className="mt-2 whitespace-pre-line break-words leading-relaxed text-mist-100">{r.message}</blockquote>
              <figcaption className="mt-3 break-words text-sm">
                <span className="font-semibold text-mist-100">{r.name}</span>
                {r.role && <span className="block">{r.role}</span>}
              </figcaption>
            </figure>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
