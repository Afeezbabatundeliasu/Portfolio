import { ContactForm } from "@/components/contact-form";
import { ExperienceList } from "@/components/experience-list";
import { LinkedText } from "@/components/linked-text";
import { Footer } from "@/components/footer";
import { ProjectList } from "@/components/project-list";
import { Reveal } from "@/components/reveal";
import { ReviewForm } from "@/components/review-form";
import { ReviewList } from "@/components/review-list";
import { Sidebar } from "@/components/sidebar";
import { ArrowLink, Section } from "@/components/ui/section";
import { getContent } from "@/lib/content";

export const revalidate = 600; // rebuild the page with fresh content at most every 10 min

export default async function Home() {
  const { profile, experiences, projects, reviews } = await getContent();
  const featured = projects.filter((p) => p.featured);

  return (
    <div className="mx-auto min-h-screen max-w-screen-xl px-6 py-12 md:px-12 md:py-20 lg:px-24 lg:py-0">
      <a
        href="#content"
        className="absolute left-0 top-0 z-50 -translate-y-full rounded-br-lg bg-gold-400 px-4 py-3 font-bold text-forest-950 focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <div className="lg:flex lg:justify-between lg:gap-4">
        <Sidebar profile={profile} showReviews={!!reviews} />

        <main id="content" className="pt-20 lg:w-[52%] lg:py-24">
          <Section id="about" title="About">
            <Reveal>
              {profile.about.map((para, i) => (
                <p key={i} className="mb-4 leading-relaxed last:mb-0">
                  <LinkedText text={para} links={projects} />
                </p>
              ))}
            </Reveal>
          </Section>

          <Section id="experience" title="Experience">
            <ExperienceList items={experiences} />
            {profile.resumeUrl && (
              <ArrowLink href={profile.resumeUrl} external>
                View full résumé
              </ArrowLink>
            )}
          </Section>

          <Section id="projects" title="Projects">
            <ProjectList items={featured} />
            <ArrowLink href="/archive">View full project archive</ArrowLink>
          </Section>

          {reviews && (
            <Section id="reviews" title="Reviews">
              <ReviewList items={reviews} />
              <ReviewForm />
            </Section>
          )}

          <Section id="contact" title="Contact">
            <Reveal>
              <ContactForm />
            </Reveal>
          </Section>

          <Footer name={profile.name} brand={profile.brand} />
        </main>
      </div>
    </div>
  );
}
