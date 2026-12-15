-- Reviews (shown only after you approve them) + image storage for the admin page.
-- Run once in Supabase → SQL Editor, after 0001_init.sql and seed.sql. Safe to re-run.

create table if not exists reviews (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  role        text,                     -- e.g. "Founder, FBI Collections"
  email       text not null,            -- private: only shown in the admin page
  rating      smallint not null check (rating between 1 and 5),
  message     text not null,
  status      text not null default 'pending' check (status in ('pending', 'approved')),
  created_at  timestamptz not null default now()
);

create index if not exists reviews_approved_idx on reviews (created_at desc) where status = 'approved';

-- Only the API (service-role key) can read or write.
alter table reviews enable row level security;
grant select, insert, update, delete on reviews to service_role;

-- Public bucket for project screenshots. Anyone can view them; only the API can upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Screenshots that ship with the site, for projects that have none yet.
update projects set images = array['/projects/fbi-collections-home.webp', '/projects/fbi-collections-shop.webp', '/projects/fbi-collections-product.webp']
  where slug = 'fbi-collections' and images = '{}';
update projects set images = array['/projects/taskduty-home.webp', '/projects/taskduty-login.webp', '/projects/taskduty-register.webp']
  where slug = 'taskduty' and images = '{}';
update projects set images = array['/projects/worknest-about.webp', '/projects/worknest-register.webp', '/projects/worknest-contact.webp']
  where slug = 'worknest' and images = '{}';
