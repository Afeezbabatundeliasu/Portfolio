import { supabase } from "../config/database.js";

export type Review = { id: string; name: string; role: string | null; rating: number; message: string };

// Approved reviews only, and never the email. Returns null until 0002_reviews_admin.sql has been run.
export async function getApprovedReviews(): Promise<Review[] | null> {
  const { data, error } = await supabase
    .from("reviews")
    .select("id, name, role, rating, message")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(30);
  if (error?.code === "42P01" || error?.code === "PGRST205") return null;
  if (error) throw error;
  return data;
}

export async function saveReview(input: { name: string; role: string | null; email: string; rating: number; message: string }) {
  const { error } = await supabase.from("reviews").insert({ ...input, status: "pending" });
  if (error) throw error;
}
