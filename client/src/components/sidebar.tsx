import type { Profile } from "@/lib/content";
import { BrandMark } from "./brand-mark";
import { NameReveal } from "./name-reveal";
import { SectionNav } from "./section-nav";
import { SocialLinks } from "./social-links";

// Left column. On desktop it stays put (sticky) while the right column scrolls.
export function Sidebar({ profile, showReviews }: { profile: Profile; showReviews: boolean }) {
  return (
    <header className="lg:sticky lg:top-0 lg:flex lg:max-h-screen lg:w-[46%] lg:flex-col lg:justify-between lg:py-24">
      <div>
        <BrandMark brand={profile.brand} />
        <div className="mt-10">
          <NameReveal name={profile.name} />
          <p className="mt-3 inline-block font-display text-xl font-medium text-gold-400 sm:text-[22px]">
            {profile.title}
            <span aria-hidden="true" className="title-underline mt-1.5 block h-px bg-gold-400/70" />
          </p>
          <p className="mt-4 max-w-xs leading-relaxed">{profile.tagline}</p>
        </div>
        <SectionNav showReviews={showReviews} />
      </div>
      <SocialLinks socials={profile.socials} />
    </header>
  );
}
