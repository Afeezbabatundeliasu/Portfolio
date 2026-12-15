// Content types (match the API) + built-in fallback so the site never shows blank.

export type Profile = {
  name: string;
  brand: string;
  title: string;
  tagline: string;
  about: string[];
  resumeUrl: string | null;
  socials: { github?: string; instagram?: string; linkedin?: string; x?: string; email?: string; phone?: string };
};

export type Experience = {
  id: string;
  period: string;
  role: string;
  company: string;
  companyUrl: string | null;
  summary: string;
  tags: string[];
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  url: string | null;
  repoUrl: string | null;
  year: number;
  builtFor: string | null;
  tags: string[];
  images: string[];
  featured: boolean;
};

export type Review = { id: string; name: string; role: string | null; rating: number; message: string };

// reviews is null until the reviews table exists (server/supabase/migrations/0002_reviews_admin.sql)
export type Content = { profile: Profile; experiences: Experience[]; projects: Project[]; reviews: Review[] | null };

export const fallbackContent: Content = {
  reviews: null,
  profile: {
    name: "Liasu Afeez Babatunde",
    brand: "Babs Digitals",
    title: "Full-Stack Developer",
    tagline: "I build fast, good-looking online stores and web apps that help businesses sell, ship and grow.",
    about: [
      "I build websites that don't just look good, they sell. Before I wrote code full-time, I spent three years fixing Meta Ads and SEO problems for businesses, so I know what happens after launch: the clicks, the drop-offs, the carts left behind. Now, through Babs Digitals, I design and build stores and web apps with that in mind: pages that load fast, a checkout people actually finish, and a look that feels like the brand.",
      "My latest build is FBI Collections, a women's fashion store with local payments and delivery to almost every state in Nigeria. Before that came TaskDuty, a task manager with sign-up, task categories and a bin for restoring deleted tasks, freshly updated. Next up is WorkNest, a job board where every role is checked before it goes live.",
    ],
    resumeUrl: null,
    socials: {
      github: "https://github.com/Afeezbabatundeliasu",
      linkedin: "https://www.linkedin.com/in/afeez-babatunde-liasu",
      instagram: "https://www.instagram.com/babsdigitals/",
      phone: "+234 906 351 1305",
    },
  },
  experiences: [
    {
      id: "babs",
      period: "2025 — Present",
      role: "Full-Stack Developer",
      company: "Babs Digitals",
      companyUrl: null,
      summary:
        "Design and build web stores and apps for clients. Shipped FBI Collections end to end: product catalogue, Paystack and OPay checkout, delivery fees by location and an admin dashboard.",
      tags: ["Next.js", "Supabase", "Tailwind CSS", "Paystack", "Vercel"],
    },
    {
      id: "daraxcel",
      period: "2022 — 2025",
      role: "Digital Marketing Expert & SEO Specialist",
      company: "Daraxcel Consult Ltd",
      companyUrl: null,
      summary:
        "Fixed Meta Ads account, campaign and technical problems for businesses, resolving over 2,000 issues, while improving campaign performance and running SEO to grow their online visibility.",
      tags: ["Meta Ads", "SEO", "Campaign optimisation", "Troubleshooting"],
    },
  ],
  projects: [
    {
      id: "fbi",
      slug: "fbi-collections",
      title: "FBI Collections",
      summary:
        "Online store for a women's clothing brand: dresses, tops, bottoms and sets, numbered sizes, Paystack and OPay payments, and delivery to almost every state.",
      url: "https://www.fbicollections.com",
      repoUrl: null,
      year: 2026,
      builtFor: "FBI Collections Ltd",
      tags: ["Next.js", "Express", "Supabase", "Memcachier", "Cloudinary", "Brevo", "Paystack"],
      images: [],
      featured: true,
    },
    {
      id: "taskduty",
      slug: "taskduty",
      title: "TaskDuty",
      summary:
        "A personal task manager: create, prioritise and track tasks by category (Urgent, Important, Work, Personal), filter by status and restore deleted tasks from a bin. Sign-up with email verification, password reset by email and a private workspace for each user.",
      url: "https://taskduty-tan.vercel.app",
      repoUrl: "https://github.com/Afeezbabatundeliasu/TASKDUTYALL",
      year: 2026,
      builtFor: "Personal project",
      tags: ["React", "TypeScript", "Vite", "Tailwind CSS", "Framer Motion", "Express", "MongoDB", "JWT", "Brevo"],
      images: [],
      featured: true,
    },

    {
      id: "worknest",
      slug: "worknest",
      title: "WorkNest",
      summary:
        "A curated job board that connects job seekers with admin-vetted roles in development, design, writing and marketing. Launching soon.",
      url: null, // add the live link once it's hosted
      repoUrl: null,
      year: 2026,
      builtFor: "Personal project",
      tags: [],
      images: [],
      featured: true,
    },
  ],
};

// Screenshots that ship with the site (client/public/projects), used for the built-in content
// and until 0002_reviews_admin.sql copies them into the database. After that, the admin page is in charge of images.
const localShots: Record<string, string[]> = {
  "fbi-collections": ["/projects/fbi-collections-home.webp", "/projects/fbi-collections-shop.webp", "/projects/fbi-collections-product.webp"],
  taskduty: ["/projects/taskduty-home.webp", "/projects/taskduty-login.webp", "/projects/taskduty-register.webp"],
  worknest: ["/projects/worknest-about.webp", "/projects/worknest-register.webp", "/projects/worknest-contact.webp"],
};

const withShots = (content: Content): Content => ({
  ...content,
  projects: content.projects.map((p) => (p.images?.length ? p : { ...p, images: localShots[p.slug] ?? [] })),
});

// Server-side fetch, re-checked every 10 minutes (ISR). Falls back if the API is down or not set.
export async function getContent(): Promise<Content> {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) return withShots(fallbackContent);
  try {
    const res = await fetch(`${apiUrl}/api/v1/content`, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`API ${res.status}`);
    const json = (await res.json()) as { data: Content };
    return json.data.reviews ? json.data : withShots({ ...json.data, reviews: null });
  } catch (err) {
    console.error("Content API unavailable, using fallback content.", err);
    return withShots(fallbackContent);
  }
}
