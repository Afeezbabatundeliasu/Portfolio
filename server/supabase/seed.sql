-- Starter content. Text in [brackets] is for you to replace.
-- Safe to re-run: it updates the profile and skips existing rows.

insert into profile (id, name, brand, title, tagline, about, resume_url, socials)
values (
  1,
  'Liasu Afeez Babatunde',
  'Babs Digitals',
  'Full-Stack Developer',
  'I build fast, good-looking online stores and web apps that help businesses sell, ship and grow.',
  array[
    'I build websites that don''t just look good, they sell. Before I wrote code full-time, I spent three years fixing Meta Ads and SEO problems for businesses, so I know what happens after launch: the clicks, the drop-offs, the carts left behind. Now, through Babs Digitals, I design and build stores and web apps with that in mind: pages that load fast, a checkout people actually finish, and a look that feels like the brand.',
    'My latest build is FBI Collections, a women''s fashion store with local payments and delivery to almost every state in Nigeria. Before that came TaskDuty, a task manager with sign-up, task categories and a bin for restoring deleted tasks, freshly updated. Next up is WorkNest, a job board where every role is checked before it goes live.'
  ],
  null,
  '{"github":"https://github.com/Afeezbabatundeliasu","linkedin":"https://www.linkedin.com/in/afeez-babatunde-liasu","instagram":"https://www.instagram.com/babsdigitals/","x":"","phone":"+234 906 351 1305","email":""}'::jsonb
)
on conflict (id) do update set
  name = excluded.name, brand = excluded.brand, title = excluded.title,
  tagline = excluded.tagline, about = excluded.about, socials = excluded.socials,
  updated_at = now();

insert into experiences (period, role, company, company_url, summary, tags, sort_order)
select * from (values
  ('2025 — Present', 'Full-Stack Developer', 'Babs Digitals', null,
   'Design and build web stores and apps for clients. Shipped FBI Collections end to end: product catalogue, Paystack and OPay checkout, delivery fees by location and an admin dashboard.',
   array['Next.js','Supabase','Tailwind CSS','Paystack','Vercel'], 1),
  ('2022 — 2025', 'Digital Marketing Expert & SEO Specialist', 'Daraxcel Consult Ltd', null,
   'Fixed Meta Ads account, campaign and technical problems for businesses, resolving over 2,000 issues, while improving campaign performance and running SEO to grow their online visibility.',
   array['Meta Ads','SEO','Campaign optimisation','Troubleshooting'], 2)
) as v(period, role, company, company_url, summary, tags, sort_order)
where not exists (select 1 from experiences);

insert into projects (slug, title, summary, url, year, built_for, tags, images, featured, sort_order)
values (
  'fbi-collections',
  'FBI Collections',
  'Online store for a women''s clothing brand: dresses, tops, bottoms and sets, numbered sizes, Paystack and OPay payments, and delivery to almost every state.',
  'https://www.fbicollections.com',
  2026,
  'FBI Collections Ltd',
  array['Next.js','Express','Supabase','Memcachier','Cloudinary','Brevo','Paystack'],
  array[]::text[],  -- paste Cloudinary screenshot URLs here (home, product, checkout)
  true,
  1
)
on conflict (slug) do nothing;

insert into projects (slug, title, summary, url, repo_url, year, built_for, tags, images, featured, sort_order)
values (
  'taskduty',
  'TaskDuty',
  'A personal task manager: create, prioritise and track tasks by category (Urgent, Important, Work, Personal), filter by status and restore deleted tasks from a bin. Sign-up with email verification, password reset by email and a private workspace for each user.',
  'https://taskduty-tan.vercel.app',
  'https://github.com/Afeezbabatundeliasu/TASKDUTYALL',
  2026,
  'Personal project',
  array['React','TypeScript','Vite','Tailwind CSS','Framer Motion','Express','MongoDB','JWT','Brevo'],
  array[]::text[],  -- paste Cloudinary screenshot URLs here (home, task list, add task)
  true,
  2
)
on conflict (slug) do update set
  title = excluded.title, summary = excluded.summary, url = excluded.url, repo_url = excluded.repo_url,
  year = excluded.year, built_for = excluded.built_for, tags = excluded.tags,
  featured = excluded.featured, sort_order = excluded.sort_order;

insert into projects (slug, title, summary, url, year, built_for, tags, images, featured, sort_order)
values (
  'worknest',
  'WorkNest',
  'A curated job board that connects job seekers with admin-vetted roles in development, design, writing and marketing. Launching soon.',
  null,  -- add the live link once it's hosted
  2026,
  'Personal project',
  array[]::text[],
  array[]::text[],
  true,
  3
)
on conflict (slug) do nothing;
