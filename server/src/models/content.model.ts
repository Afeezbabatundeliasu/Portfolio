import { supabase } from "../config/database.js";
import { AppError } from "../lib/responseHandler.js";

// Supabase rows are snake_case; the API returns camelCase.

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

export async function getProfile(): Promise<Profile> {
  const { data, error } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  if (!data) throw new AppError("Profile not set up yet. Run seed.sql.", 404);
  return {
    name: data.name,
    brand: data.brand,
    title: data.title,
    tagline: data.tagline,
    about: data.about ?? [],
    resumeUrl: data.resume_url,
    socials: data.socials ?? {},
  };
}

export async function getExperiences(): Promise<Experience[]> {
  const { data, error } = await supabase
    .from("experiences")
    .select("id, period, role, company, company_url, summary, tags")
    .eq("is_visible", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    period: r.period,
    role: r.role,
    company: r.company,
    companyUrl: r.company_url,
    summary: r.summary,
    tags: r.tags ?? [],
  }));
}

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("id, slug, title, summary, url, repo_url, year, built_for, tags, images, featured")
    .eq("is_visible", true)
    .order("year", { ascending: false })
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    url: r.url,
    repoUrl: r.repo_url,
    year: r.year,
    builtFor: r.built_for,
    tags: r.tags ?? [],
    images: r.images ?? [],
    featured: r.featured,
  }));
}

export async function saveContactMessage(input: { name: string; email: string; message: string }) {
  const { data, error } = await supabase
    .from("contact_messages")
    .insert(input)
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function markMessageEmailed(id: string) {
  await supabase.from("contact_messages").update({ emailed: true }).eq("id", id);
}
