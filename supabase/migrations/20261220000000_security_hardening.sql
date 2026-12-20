-- Security audit, 20 Dec 2026. Already applied to the live database on 20 Dec; kept here as a record.
-- Safe to run again.

-- The batch 43 loader was callable by anyone with the public site key (it needed a secret word, but
-- it should never have been public). Batch 43 is finished.
revoke execute on function public.b43_stage_put(text, jsonb) from public, anon, authenticated;

-- Fix the "mutable search_path" warning from the Supabase security advisor.
alter function public.touch_updated_at() set search_path = public;

-- Private tables: row level security already hides every row from the public key. This also removes
-- the table permissions themselves, so a future policy mistake can't expose them. Only the server
-- (service role) uses these tables.
revoke all on table public.admin_credentials, public.analytics_events, public.email_signups,
  public.outreach_leads, public.paid_profiles, public.subscriptions, public.trainer_outreach
  from anon, authenticated;
