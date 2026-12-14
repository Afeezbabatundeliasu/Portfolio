# Babs Digitals: portfolio of Liasu Afeez Babatunde

Same setup as FBI Collections: two apps, each deployed as its own Vercel project.

```
babs-portfolio/
├── client/   Next.js 15 (App Router) + Tailwind v4 + TanStack Query  → Vercel project #1
└── server/   Express 5 API on Vercel + Supabase + Memcachier + Brevo → Vercel project #2
```

| Concern | Tool | Where |
|---|---|---|
| Content (profile, experience, projects) | Supabase Postgres, edited in Table Editor | `server/supabase/`, `server/src/models/content.model.ts` |
| Cache | Memcachier (memjs), namespace versioning, 10 min | `server/src/lib/cache.ts` |
| Contact form email | Brevo REST API (reply-to = visitor) | `server/src/services/email.service.ts` |
| Screenshots | Cloudinary URLs, resized on Cloudinary's CDN | `client/src/lib/image-loader.ts` |
| Validation | Zod on both sides | `features/contact/api.ts`, `controllers/contact.controller.ts` |
| Spam protection | Rate limit (5/hour/IP) + hidden honeypot field | `middlewares/rateLimit.middleware.ts` |

Paystack and sessions aren't used: a portfolio takes no payments or logins.

## Run locally

```bash
# 1. Supabase: new project → SQL Editor → run, in order:
#    server/supabase/migrations/0001_init.sql
#    server/supabase/seed.sql

# 2. API
cd server
cp .env.example .env      # Supabase URL + service-role key, Brevo, ADMIN_TOKEN
npm install
npm run dev               # http://localhost:4000/health

# 3. Site
cd ../client
cp .env.example .env.local
npm install
npm run dev               # http://localhost:3000
```

The site works without the API: if `API_URL` is empty or the API is down, it shows the built-in content in `client/src/lib/content.ts`.

## Editing content

1. Supabase → Table Editor → `profile`, `experiences` or `projects`.
   - `projects.featured = true` shows a project on the home page; every visible project is in `/archive`.
   - `projects.images`: Cloudinary URLs of 16:10 screenshots. The first is the cover; hovering the card cycles through the rest.
   - `profile.socials`: `{"github", "linkedin", "instagram", "x", "phone", "email"}`. Empty ones are hidden.
   - `profile.resume_url`: when set, "View full résumé" appears.
   - `profile.about`: any project title you write here (e.g. "FBI Collections", "TaskDuty") becomes a link to that project's live site automatically.
2. Changes show within ~10 minutes. To show them right away:
   ```bash
   curl -X POST https://<api-project>.vercel.app/api/v1/cache/clear -H "Authorization: Bearer <ADMIN_TOKEN>"
   ```
   (The page itself also refreshes every 10 minutes.)

Contact messages are saved in `contact_messages` before the email is sent, so none are lost if Brevo fails.

## Updating an existing database

Already ran `seed.sql`? Run the files in `server/supabase/updates/` in date order instead (each is safe to re-run). `2026-12-14_taskduty.sql` adds TaskDuty and mentions it in your About text. Then clear the cache (above) to see it right away.

## Deploy (Vercel)

1. **API project:** root directory `server`, framework "Other". Add every key from `server/.env.example`, with `NODE_ENV=production` and `CLIENT_URL=https://<your-domain>`.
2. **Site project:** root directory `client`, framework Next.js. Set `API_URL=https://<api-project>.vercel.app` and `NEXT_PUBLIC_SITE_URL=https://<your-domain>`.
3. **Brevo:** verify the sender domain for `EMAIL_SENDER`, or emails land in spam.

## Still to do

- **Logo:** `client/public/logo.svg` and `client/src/app/icon.svg` (favicon) are placeholders. Replace both with the Babs Digitals logo.
- Fill in the `[brackets]` in `seed.sql` (or straight in Supabase), plus your LinkedIn, X and email.
- Upload FBI Collections screenshots (home, product, checkout) to Cloudinary and paste the URLs into `projects.images`.

## Animations (all off under "reduce motion")

- Name letters rise in on load; a gold line draws under the title.
- "Gold grid reveal" spotlight follows the mouse (mouse devices only).
- Nav line grows and turns gold for the section in view (desktop).
- Cards fade up as they scroll in; hovering one dims the others (desktop).
- Project thumbnail cycles screenshots on hover; arrows nudge on hover.
