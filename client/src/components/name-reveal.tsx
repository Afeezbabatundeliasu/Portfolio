// Letters of the name rise in one after another (pure CSS, see .name-letter).
// Screen readers get the plain name; the letter spans are hidden from them.
export function NameReveal({ name }: { name: string }) {
  let i = 0;
  return (
    <h1
      aria-label={name}
      className="font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-mist-100 sm:text-5xl lg:text-[52px]"
    >
      {name.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
          {word.split("").map((ch) => {
            const delay = 0.15 + i++ * 0.035;
            return (
              <span key={i} className="name-letter" style={{ animationDelay: `${delay}s` }}>
                {ch}
              </span>
            );
          })}
          {/* keep the space between words */}
          {w < name.split(" ").length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </h1>
  );
}
