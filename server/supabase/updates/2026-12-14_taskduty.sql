-- Adds TaskDuty to your projects. Safe to re-run (updates it, keeps any images you added).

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
