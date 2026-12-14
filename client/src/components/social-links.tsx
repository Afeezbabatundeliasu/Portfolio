import type { Profile } from "@/lib/content";
import { GitHubIcon, InstagramIcon, LinkedInIcon, MailIcon, PhoneIcon, XIcon } from "./icons";

// Only links that are filled in (in Supabase) are shown.
export function SocialLinks({ socials }: { socials: Profile["socials"] }) {
  const links = [
    socials.github && { href: socials.github, label: "GitHub", Icon: GitHubIcon },
    socials.linkedin && { href: socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
    socials.instagram && { href: socials.instagram, label: "Instagram", Icon: InstagramIcon },
    socials.x && { href: socials.x, label: "X (Twitter)", Icon: XIcon },
    // tel: opens the phone dialler on mobile; spaces are removed so the link always works
    socials.phone && { href: `tel:${socials.phone.replace(/\s+/g, "")}`, label: `Call ${socials.phone}`, Icon: PhoneIcon },
    socials.email && { href: `mailto:${socials.email}`, label: "Email", Icon: MailIcon },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof GitHubIcon }[];

  return (
    <ul className="-ml-2.5 mt-8 flex flex-wrap items-center gap-1" aria-label="Social media and contact">
      {links.map(({ href, label, Icon }) => {
        const external = href.startsWith("http");
        return (
          <li key={label}>
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer noopener" : undefined}
              aria-label={external ? `${label} (opens in a new tab)` : label}
              title={label}
              className="flex size-11 items-center justify-center text-mist-300 transition hover:-translate-y-0.5 hover:text-gold-400"
            >
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
