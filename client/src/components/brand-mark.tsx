import Image from "next/image";

// Logo + brand name. Replace public/logo.svg with the real Babs Digitals logo.
export function BrandMark({ brand }: { brand: string }) {
  return (
    <a href="/" className="inline-flex items-center gap-3" aria-label={`${brand}, home`}>
      <Image src="/logo.svg" alt="" width={44} height={44} priority className="size-11 rounded-xl" />
      <span className="font-display text-lg font-bold tracking-wide text-mist-100">{brand}</span>
    </a>
  );
}
