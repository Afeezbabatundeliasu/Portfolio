import { revalidatePath } from "next/cache";

// Called by the admin page after each change, so the site updates at once instead of within 10 minutes.
// The API decides whether the caller is signed in.
export async function POST(request: Request) {
  const apiUrl = process.env.API_URL;
  if (!apiUrl) return Response.json({ revalidated: false }, { status: 503 });
  const session = await fetch(`${apiUrl}/api/v1/admin/session`, {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  }).catch(() => null);
  if (!session?.ok) return Response.json({ revalidated: false }, { status: 401 });
  revalidatePath("/");
  revalidatePath("/archive");
  return Response.json({ revalidated: true });
}
