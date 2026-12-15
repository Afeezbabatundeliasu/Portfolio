import { randomUUID } from "node:crypto";
import { supabase } from "../config/database.js";
import { AppError } from "../lib/responseHandler.js";
import type { ExperienceInput, ProfileInput, ProjectInput } from "../schemas/admin.schema.js";
import { getProfile } from "./content.model.js";

const BUCKET = "project-images";

// Everything the admin page shows, hidden items included.
export async function getAdminData() {
  const [profile, projects, experiences, reviews, messages] = await Promise.all([
    getProfile(),
    supabase.from("projects").select("*").order("year", { ascending: false }).order("sort_order", { ascending: true }),
    supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
    supabase.from("reviews").select("*").order("created_at", { ascending: false }),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(200),
  ]);
  for (const r of [projects, experiences, messages]) if (r.error) throw r.error;
  if (reviews.error) throw new AppError("The reviews table is missing. Run server/supabase/migrations/0002_reviews_admin.sql in Supabase.", 503);

  return {
    profile,
    projects: projects.data!.map((r) => ({
      id: r.id, slug: r.slug, title: r.title, summary: r.summary, url: r.url, repoUrl: r.repo_url, year: r.year,
      builtFor: r.built_for, tags: r.tags ?? [], images: r.images ?? [], featured: r.featured, visible: r.is_visible, sortOrder: r.sort_order,
    })),
    experiences: experiences.data!.map((r) => ({
      id: r.id, period: r.period, role: r.role, company: r.company, companyUrl: r.company_url, summary: r.summary,
      tags: r.tags ?? [], visible: r.is_visible, sortOrder: r.sort_order,
    })),
    reviews: reviews.data!.map((r) => ({
      id: r.id, name: r.name, role: r.role, email: r.email, rating: r.rating, message: r.message, status: r.status, createdAt: r.created_at,
    })),
    messages: messages.data!.map((r) => ({ id: r.id, name: r.name, email: r.email, message: r.message, createdAt: r.created_at })),
  };
}

export async function updateProfile(p: ProfileInput) {
  const { error } = await supabase
    .from("profile")
    .update({
      name: p.name, brand: p.brand, title: p.title, tagline: p.tagline, about: p.about,
      resume_url: p.resumeUrl, socials: p.socials, updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) throw error;
}

const projectRow = (p: ProjectInput) => ({
  slug: p.slug, title: p.title, summary: p.summary, url: p.url, repo_url: p.repoUrl, year: p.year, built_for: p.builtFor,
  tags: p.tags, images: p.images, featured: p.featured, is_visible: p.visible, sort_order: p.sortOrder,
});

const experienceRow = (e: ExperienceInput) => ({
  period: e.period, role: e.role, company: e.company, company_url: e.companyUrl, summary: e.summary,
  tags: e.tags, is_visible: e.visible, sort_order: e.sortOrder,
});

export const saveProject = (p: ProjectInput, id?: string) => save("projects", projectRow(p), id);
export const saveExperience = (e: ExperienceInput, id?: string) => save("experiences", experienceRow(e), id);

async function save(table: "projects" | "experiences", row: Record<string, unknown>, id?: string) {
  const query = id ? supabase.from(table).update(row).eq("id", id) : supabase.from(table).insert(row);
  const { data, error } = await query.select("id");
  if (error?.code === "23505") throw new AppError("Another project already uses that short name. Choose a different one.", 409);
  if (error) throw error;
  if (!data?.length) throw new AppError("That item no longer exists. Refresh the page.", 404);
  return data[0].id as string;
}

export async function setReviewStatus(id: string, status: "pending" | "approved") {
  const { data, error } = await supabase.from("reviews").update({ status }).eq("id", id).select("id");
  if (error) throw error;
  if (!data?.length) throw new AppError("That review no longer exists. Refresh the page.", 404);
}

export async function removeRow(table: "projects" | "experiences" | "reviews" | "contact_messages", id: string) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function uploadImage(file: Buffer, type: { mime: string; ext: string }) {
  const path = `${randomUUID()}.${type.ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: type.mime, cacheControl: "31536000" });
  if (error) throw new AppError(`The image couldn't be stored (${error.message}).`, 502);
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
