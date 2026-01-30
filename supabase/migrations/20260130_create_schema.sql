create extension if not exists "pgcrypto";

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  review_date date not null,
  user_email text not null,
  review_text text not null,
  sentiment_score numeric(6, 3),
  sentiment_label text
);

create index if not exists reviews_created_at_idx on public.reviews (created_at desc);
create index if not exists reviews_review_date_idx on public.reviews (review_date desc);

create table if not exists public.sentiment_summary (
  id smallint primary key default 1,
  updated_at timestamptz not null default now(),
  overall_score numeric(6, 3) not null default 0,
  sentiment_label text not null default 'No data yet',
  total_reviews integer not null default 0,
  constraint sentiment_summary_singleton check (id = 1)
);

insert into public.sentiment_summary (id)
values (1)
on conflict (id) do nothing;

alter table public.reviews enable row level security;
alter table public.sentiment_summary enable row level security;

create policy reviews_select_public
  on public.reviews
  for select
  using (true);

create policy sentiment_summary_select_public
  on public.sentiment_summary
  for select
  using (true);
