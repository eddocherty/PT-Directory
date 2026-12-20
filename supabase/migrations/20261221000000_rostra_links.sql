-- Rostra (rostra.coach) subscribers get a LocalPT paid profile included in their plan.
-- Rostra tells us, by a signed call to /api/rostra/sync, which listing is theirs and whether
-- their plan is live. One row per linked listing. Server only: RLS on, no policies.
-- Safe to run more than once.
create table if not exists public.rostra_links (
  trainer_id uuid primary key references public.trainers (id) on delete cascade,
  rostra_trainer_id uuid not null unique,
  active boolean not null default false,       -- their Rostra plan is live, so the paid page is on
  booking_url text,                            -- their public Rostra page, when they have one
  profile jsonb not null default '{}',         -- the last copy of their Rostra profile we were sent
  synced_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists rostra_links_active_idx on public.rostra_links (trainer_id) where active;
alter table public.rostra_links enable row level security;
revoke all on public.rostra_links from anon, authenticated;
