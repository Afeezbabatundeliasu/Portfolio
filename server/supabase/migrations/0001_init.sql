-- Babs Digitals portfolio: content tables + contact messages.
-- Run once in Supabase → SQL Editor. Edit content later in Table Editor.

create table if not exists profile (
  id          smallint primary key default 1 check (id = 1), -- single row
  name        text not null,
  brand       text not null,
  title       text not null,
  tagline     text not null,
  about       text[] not null default '{}',      -- one item per paragraph
  resume_url  text,
  socials     jsonb not null default '{}'::jsonb, -- {"github","linkedin","x","email"}
  updated_at  timestamptz not null default now()
);

create table if not exists experiences (
  id          uuid primary key default gen_random_uuid(),
  period      text not null,            -- e.g. "2024 — Present"
  role        text not null,
  company     text not null,
  company_url text,
  summary     text not null,
  tags        text[] not null default '{}',
  sort_order  int not null default 0,   -- lower shows first
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  summary     text not null,
  url         text,
  repo_url    text,
  year        int not null,
  built_for   text,                     -- client or company, shown in the archive
  tags        text[] not null default '{}',
  images      text[] not null default '{}', -- Cloudinary URLs, 16:10, first = cover
  featured    boolean not null default false, -- featured = shown on the home page
  sort_order  int not null default 0,
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  message     text not null,
  emailed     boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists experiences_order_idx on experiences (sort_order) where is_visible;
create index if not exists projects_order_idx on projects (year desc, sort_order) where is_visible;

-- Lock everything down: only the API (service-role key) can read or write.
alter table profile          enable row level security;
alter table experiences      enable row level security;
alter table projects         enable row level security;
alter table contact_messages enable row level security;
