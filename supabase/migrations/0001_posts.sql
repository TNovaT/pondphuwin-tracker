
create extension if not exists pgcrypto;

create table if not exists public.posts (
 id uuid primary key default gen_random_uuid(),
 external_id text not null unique,
 person text not null check (person in ('Pond','Phuwin','Permpoon')),
 platform text not null check (platform in ('Instagram','X','TikTok','YouTube','News','Fan')),
 title text not null,
 body text,
 url text not null,
 media_url text,
 kind text not null default 'text' check (kind in ('text','image','video')),
 published_at timestamptz,
 collected_at timestamptz not null default now(),
 source text,
 created_at timestamptz not null default now()
);

create index if not exists posts_published_at_idx on public.posts(published_at desc);
create index if not exists posts_person_published_idx on public.posts(person,published_at desc);

alter table public.posts enable row level security;

drop policy if exists "Public can read posts" on public.posts;

create policy "Public can read posts"
on public.posts for select using (true);

-- Inserts/updates must happen through a trusted Edge Function using server-side secrets.
