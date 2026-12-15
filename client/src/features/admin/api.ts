import { api, type ApiEnvelope } from "@/lib/api";
import type { Experience, Profile, Project, Review } from "@/lib/content";

export type AdminProject = Project & { visible: boolean; sortOrder: number };
export type AdminExperience = Experience & { visible: boolean; sortOrder: number };
export type AdminReview = Review & { email: string; status: "pending" | "approved"; createdAt: string };
export type AdminMessage = { id: string; name: string; email: string; message: string; createdAt: string };
export type AdminData = {
  profile: Profile;
  projects: AdminProject[];
  experiences: AdminExperience[];
  reviews: AdminReview[];
  messages: AdminMessage[];
};

const unwrap = <T,>(p: Promise<ApiEnvelope<T>>) => p.then((r) => r.data);

export const getAdminData = () => unwrap(api.get<never, ApiEnvelope<AdminData>>("/admin/data"));
export const login = (password: string) => unwrap(api.post<never, ApiEnvelope<unknown>>("/admin/login", { password }));
export const logout = () => unwrap(api.post<never, ApiEnvelope<unknown>>("/admin/logout"));

export type Change = { method: "post" | "put" | "patch" | "delete"; path: string; body?: unknown };

// Saves, then refreshes the public pages. If only the refresh fails, the site still catches up within 10 minutes.
export async function change({ method, path, body }: Change) {
  await api.request({ method, url: `/admin${path}`, data: body });
  await fetch("/admin/revalidate", { method: "POST" }).catch(() => undefined);
}

// Shrinks the picture in the browser first, so uploads are quick and phone photos fit.
export async function uploadImage(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`"${file.name}" isn't an image this browser can open. Use JPG, PNG or WebP.`);
  });
  const scale = Math.min(1, 1600 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new Error("The image couldn't be prepared. Try a different file.");
  const res = await api.post<never, ApiEnvelope<{ url: string }>>("/admin/images", blob, { headers: { "Content-Type": "image/jpeg" }, timeout: 60000 });
  return res.data.url;
}
