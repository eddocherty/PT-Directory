-- Faster trainer search, 22 Dec 2026. Same inputs and same trainers in the results. Safe to run again.
--
-- What changed from the version in 20261122120000_profiles_reviews.sql:
--   * Distances are worked out with ordinary arithmetic on two new columns, lat and lng, instead of PostGIS. Loading
--     PostGIS cost the first search on each new database connection 0.1 to 0.4 seconds, which on a quiet site is most
--     searches. The formula (Andoyer-Lambert) agrees with PostGIS to well under a metre at the distances we use.
--   * lat has an index, so a search near Leeds no longer looks at trainers in Aberdeen.
--   * Matching trainers are found and sorted using only the columns that needs. Styles, goals and the rest of the listing
--     are then read for the one page of results shown, not for every match (London has about 1,800).
--   * Style and goal filters use an indexed lookup instead of building every trainer's list and checking it.
--   * plan_cache_mode = force_custom_plan plans each search for the filters it was given, so unused filters cost nothing.
--   * Ties now end on the trainer's id, so nobody can appear on two pages of results or be missed between them.

-- Kept in step with location by the database itself. Adding them locks the table for a second or two.
alter table public.trainers
  add column if not exists lat double precision
    generated always as (extensions.st_y(location::extensions.geometry)) stored,
  add column if not exists lng double precision
    generated always as (extensions.st_x(location::extensions.geometry)) stored;
create index if not exists trainers_lat_idx on public.trainers (lat);
analyze public.trainers;

create or replace function public.search_trainers(
  p_lat double precision default null,
  p_lng double precision default null,
  p_radius_miles double precision default 25,
  p_city text default null,
  p_styles text[] default null,
  p_goals text[] default null,
  p_sports text[] default null,
  p_online boolean default null,
  p_home_visits boolean default null,
  p_max_price integer default null,
  p_gender text default null,
  p_query text default null,
  p_limit integer default 24,
  p_offset integer default 0
)
returns table (
  id uuid, slug text, name text, business_name text, headline text, city text, region text,
  postcode_district text, in_person boolean, online boolean, home_visits boolean,
  price_from integer, price_to integer, gender text, image_url text, is_sample boolean,
  claimed boolean, free_consultation boolean, styles text[], goals text[], sports text[],
  rating_avg double precision, review_count integer, distance_miles double precision, total_count bigint
)
language plpgsql stable
set search_path = public
set plan_cache_mode = force_custom_plan
as $$
#variable_conflict use_column
declare
  -- How much the earth is flattened at the poles (WGS84), and the search point's latitude corrected for it.
  v_f constant double precision := 1 / 298.257223563;
  v_b double precision := atan((1 - 1 / 298.257223563) * tan(radians(p_lat)));
  v_near boolean := p_lat is not null and p_lng is not null;
  -- A box just bigger than the search circle (a degree of latitude is always more than 68 miles).
  v_dlat double precision := p_radius_miles / 68;
  v_dlng double precision := p_radius_miles / (68 * cos(radians(least(abs(p_lat) + p_radius_miles / 68, 89))));
begin
  return query
  with hits as materialized (
    select t.id as hit_id, t.name as hit_name, t.claimed_by is not null as hit_claimed, d.miles as dist
    from trainers t
    -- r.b: corrected latitude. a.s: the angle between the two points. d.miles: that angle as miles over the ground.
    cross join lateral (select atan((1 - v_f) * tan(radians(t.lat))) as b) r
    cross join lateral (select 2 * asin(least(1, sqrt(sin((r.b - v_b) / 2) ^ 2 + cos(r.b) * cos(v_b) * sin(radians(t.lng - p_lng) / 2) ^ 2))) as s) a
    cross join lateral (select case when a.s < 1e-9 then 0 else 6378137 / 1609.344 * (a.s - v_f / 2 * (
        (a.s - sin(a.s)) * (sin((r.b + v_b) / 2) * cos((r.b - v_b) / 2) / cos(a.s / 2)) ^ 2
      + (a.s + sin(a.s)) * (cos((r.b + v_b) / 2) * sin((r.b - v_b) / 2) / sin(a.s / 2)) ^ 2)) end as miles) d
    where t.status = 'published'
      and (not v_near
           or (t.lat between p_lat - v_dlat and p_lat + v_dlat
               and t.lng between p_lng - v_dlng and p_lng + v_dlng
               and d.miles <= p_radius_miles)
           or (p_online is true and t.online))
      and (p_city is null or lower(t.city) = lower(p_city))
      and (p_online is null or t.online = p_online)
      and (p_home_visits is null or t.home_visits = p_home_visits)
      and (p_max_price is null or coalesce(t.price_from, 0) <= p_max_price)
      and (p_gender is null or t.gender = p_gender)
      and (p_sports is null or t.sports && p_sports)
      and (p_query is null or t.name ilike '%' || p_query || '%'
           or t.business_name ilike '%' || p_query || '%'
           or t.headline ilike '%' || p_query || '%')
      and (p_styles is null or t.id in (select ts.trainer_id from trainer_styles ts where ts.style_slug = any (p_styles)))
      and (p_goals is null or t.id in (select tg.trainer_id from trainer_goals tg where tg.goal_slug = any (p_goals)))
  ),
  shown as (
    select h.*, r.rating_avg as hit_rating, r.review_count as hit_reviews, count(*) over () as hit_total
    from hits h
    left join trainer_ratings r on r.trainer_id = h.hit_id
    order by h.dist asc nulls last, h.hit_claimed desc, r.rating_avg desc nulls last, h.hit_name, h.hit_id
    limit p_limit offset p_offset
  )
  select t.id, t.slug, t.name, t.business_name, t.headline, t.city, t.region,
    t.postcode_district, t.in_person, t.online, t.home_visits, t.price_from,
    t.price_to, t.gender, t.image_url, t.is_sample, s.hit_claimed, t.free_consultation,
    coalesce((select array_agg(ts.style_slug order by ts.style_slug) from trainer_styles ts where ts.trainer_id = t.id), '{}'),
    coalesce((select array_agg(tg.goal_slug order by tg.goal_slug) from trainer_goals tg where tg.trainer_id = t.id), '{}'),
    t.sports, s.hit_rating, coalesce(s.hit_reviews, 0), s.dist, s.hit_total
  from shown s
  join trainers t on t.id = s.hit_id
  order by s.dist asc nulls last, s.hit_claimed desc, s.hit_rating desc nulls last, s.hit_name, s.hit_id;
end;
$$;

grant execute on function public.search_trainers to anon, authenticated;
