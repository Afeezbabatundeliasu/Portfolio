import { z } from "zod";

const text = (label: string, max: number) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const optionalText = (max: number) => z.string().trim().max(max).transform((v) => v || null);

// Only web links: blocks things like "javascript:" from ever reaching the page.
const isWebUrl = (v: string) => /^https?:\/\//i.test(v) && URL.canParse(v);
const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || isWebUrl(v), "Use a full link starting with https://")
  .transform((v) => v || null);
const image = z.string().trim().max(500).refine((v) => isWebUrl(v) || /^\/projects\/[\w.-]+$/.test(v), "Not a valid image link");
const tags = z.array(z.string().trim().min(1).max(40)).max(20);
const socialUrl = optionalUrl.transform((v) => v ?? "");

export const loginSchema = z.object({ password: z.string().min(1, "Enter your password").max(200) });

export const profileSchema = z.object({
  name: text("Name", 80),
  brand: text("Brand", 80),
  title: text("Job title", 80),
  tagline: text("Tagline", 300),
  about: z.array(z.string().trim().min(1).max(3000)).min(1, "Bio is required").max(12),
  resumeUrl: optionalUrl,
  socials: z.object({
    github: socialUrl,
    linkedin: socialUrl,
    instagram: socialUrl,
    x: socialUrl,
    phone: z.string().trim().max(30).regex(/^[+\d\s()-]*$/, "Use digits, spaces and + only"),
    email: z.string().trim().max(120).refine((v) => !v || z.string().email().safeParse(v).success, "Enter a valid email"),
  }),
});

export const projectSchema = z.object({
  slug: z.string().trim().min(1, "Short name is required").max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  title: text("Title", 100),
  summary: text("Description", 1000),
  url: optionalUrl,
  repoUrl: optionalUrl,
  year: z.number().int().min(2000, "Enter a valid year").max(2100, "Enter a valid year"),
  builtFor: optionalText(100),
  tags,
  images: z.array(image).max(10, "Use 10 images or fewer"),
  featured: z.boolean(),
  visible: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const experienceSchema = z.object({
  period: text("Period", 60),
  role: text("Role", 120),
  company: text("Company", 120),
  companyUrl: optionalUrl,
  summary: text("Description", 1500),
  tags,
  visible: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export const reviewStatusSchema = z.object({ status: z.enum(["pending", "approved"]) });

export type ProfileInput = z.infer<typeof profileSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ExperienceInput = z.infer<typeof experienceSchema>;
