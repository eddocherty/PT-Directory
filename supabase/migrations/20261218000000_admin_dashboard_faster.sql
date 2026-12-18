-- Faster admin dashboard (18 Dec 2026).
-- The "page views per day" chart used to count each day separately, going back over every visit for each day,
-- so it got slower with every day and every visit (4.4 seconds for the 12-month view). Now it counts all the days
-- in one pass. The numbers are the same. Safe to run more than once.

create or replace function public.admin_dashboard(p_days integer default 30, p_traffic text default 'real')
returns jsonb
language sql stable
set search_path = public
as $$
  with base as (
    select e.*, e.created_at::date as d from analytics_events e
    where e.created_at >= now() - make_interval(days => p_days)
  ),
  flagged as (
    select d, visitor_hash, min(reason) as reason from base
    where visitor_hash is not null and traffic <> 'real' group by 1, 2
  ),
  heavy as (
    select d, visitor_hash from base
    where visitor_hash is not null and kind = 'pageview' group by 1, 2 having count(*) >= 100
  ),
  tagged as (
    select b.*,
      case when b.traffic <> 'real' then b.traffic
           when f.d is not null or h.d is not null then 'internal'
           else 'real' end as eff,
      case when b.traffic <> 'real' then coalesce(b.reason, b.traffic)
           when f.d is not null then 'same-device'
           when h.d is not null then 'heavy'
           end as eff_reason
    from base b
    left join flagged f on f.d = b.d and f.visitor_hash = b.visitor_hash
    left join heavy h on h.d = b.d and h.visitor_hash = b.visitor_hash
  ),
  ev as (
    select * from tagged
    where case p_traffic when 'all' then true when 'excluded' then eff <> 'real' else eff = 'real' end
  ),
  pv as (select * from ev where kind = 'pageview')
  select jsonb_build_object(
    'pageviews', (select count(*) from pv),
    'visitors', (select count(distinct (visitor_hash, d)) from pv where visitor_hash is not null),
    'profile_views', (select count(*) from pv where trainer_id is not null),
    'contacts', (select count(*) from ev where kind = 'contact'),
    'split', jsonb_build_object(
      'real', (select count(*) from tagged where kind = 'pageview' and eff = 'real'),
      'internal', (select count(*) from tagged where kind = 'pageview' and eff = 'internal'),
      'bot', (select count(*) from tagged where kind = 'pageview' and eff = 'bot'),
      'real_visitors', (select count(distinct (visitor_hash, d)) from tagged where kind = 'pageview' and eff = 'real' and visitor_hash is not null),
      'real_contacts', (select count(*) from tagged where kind = 'contact' and eff = 'real'),
      'excluded_contacts', (select count(*) from tagged where kind = 'contact' and eff <> 'real')
    ),
    'reasons', coalesce((
      select jsonb_agg(x order by x.views desc) from (
        select eff_reason as reason, eff as traffic, count(*) as views
        from tagged where kind = 'pageview' and eff <> 'real' group by 1, 2) x), '[]'::jsonb),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('day', s.day::date, 'pageviews', coalesce(p.pv, 0), 'visitors', coalesce(p.uv, 0), 'excluded', coalesce(x.ex, 0)) order by s.day)
      from generate_series((now() - make_interval(days => p_days - 1))::date, now()::date, interval '1 day') s(day)
      left join (select d, count(*) as pv, count(distinct visitor_hash) as uv from pv group by d) p on p.d = s.day::date
      left join (select d, count(*) as ex from tagged where kind = 'pageview' and eff <> 'real' group by d) x on x.d = s.day::date
    ), '[]'::jsonb),
    'top_pages', coalesce((
      select jsonb_agg(x) from (
        select path, count(*) as views, count(distinct (visitor_hash, d)) as visitors
        from pv group by path order by views desc limit 15) x), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(x) from (
        select coalesce(referrer_host, 'Direct / none') as source, count(*) as views
        from pv group by 1 order by views desc limit 15) x), '[]'::jsonb),
    'countries', coalesce((
      select jsonb_agg(x) from (
        select coalesce(country, '??') as country, count(*) as views
        from pv group by 1 order by views desc limit 10) x), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(x) from (
        select coalesce(device, 'unknown') as device, count(*) as views
        from pv group by 1 order by views desc) x), '[]'::jsonb),
    'trainer_stats', coalesce((
      select jsonb_agg(x) from (
        select trainer_id,
          count(*) filter (where kind = 'pageview') as views,
          count(*) filter (where kind = 'contact') as contacts
        from ev where trainer_id is not null group by trainer_id) x), '[]'::jsonb)
  );
$$;

revoke execute on function public.admin_dashboard(integer, text) from public, anon, authenticated;
grant execute on function public.admin_dashboard(integer, text) to service_role;
