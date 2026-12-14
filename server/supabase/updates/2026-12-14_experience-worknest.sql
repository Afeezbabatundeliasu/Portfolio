-- Run after 2026-12-14_taskduty.sql. Safe to re-run.

-- 1. About: your new bio (replaces both paragraphs).
update profile
set about = array[
      'I build websites that don''t just look good, they sell. Before I wrote code full-time, I spent three years fixing Meta Ads and SEO problems for businesses, so I know what happens after launch: the clicks, the drop-offs, the carts left behind. Now, through Babs Digitals, I design and build stores and web apps with that in mind: pages that load fast, a checkout people actually finish, and a look that feels like the brand.',
      'My latest build is FBI Collections, a women''s fashion store with local payments and delivery to almost every state in Nigeria. Before that came TaskDuty, a task manager with sign-up, task categories and a bin for restoring deleted tasks, freshly updated. Next up is WorkNest, a job board where every role is checked before it goes live.'
    ],
    updated_at = now()
where id = 1;

-- 2. Experience: remove the [Your role] placeholder, add Daraxcel Consult.
delete from experiences where role = '[Your role]';

insert into experiences (period, role, company, company_url, summary, tags, sort_order)
select '2022 — 2025', 'Digital Marketing Expert & SEO Specialist', 'Daraxcel Consult Ltd', null,
       'Fixed Meta Ads account, campaign and technical problems for businesses, resolving over 2,000 issues, while improving campaign performance and running SEO to grow their online visibility.',
       array['Meta Ads','SEO','Campaign optimisation','Troubleshooting'], 2
where not exists (select 1 from experiences where company = 'Daraxcel Consult Ltd');

-- 3. Projects: WorkNest (no link yet; add it in Table Editor → projects.url once hosted).
insert into projects (slug, title, summary, url, year, built_for, tags, images, featured, sort_order)
values ('worknest', 'WorkNest',
        'A curated job board that connects job seekers with admin-vetted roles in development, design, writing and marketing. Launching soon.',
        null, 2026, 'Personal project', array[]::text[], array[]::text[], true, 3)
on conflict (slug) do update set summary = excluded.summary, built_for = excluded.built_for;

-- 4. Babs Digitals start year.
update experiences set period = '2025 — Present' where company = 'Babs Digitals' and period in ('[Year] — Present', '2026 — Present');
