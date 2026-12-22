-- Faster trainer search, 22 Dec 2026. Same inputs, same results in the same order, safe to run again.
--
-- What changed from the version in 20261122120000_profiles_reviews.sql:
--   * Matching trainers are found and sorted using only the columns that needs. Styles, goals and the rest of the listing
--     are then read for the one page of results shown, not for every match (London has about 1,800).
--   * Style and goal filters use an indexed lookup instead of building every trainer's list and checking it.
--   * plan_cache_mode = force_custom_plan plans each search for the filters it was given, so unused filters cost nothing.
--   * Ties now end on the trainer's id, so nobody can appear on two pages of results or be missed between them.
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
set search_path = public, extensions
set plan_cache_mode = force_custom_plan
as $$
#variable_conflict use_column
declare
  v_origin geography := case when p_lat is not null and p_lng is not null
    then st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography end;
begin
  return query
  with hits as materialized (
    select t.id as hit_id, t.name as hit_name, t.claimed_by is not null as hit_claimed,
      case when v_origin is not null and t.location is not null
        then st_distance(t.location, v_origin) / 1609.344 end as dist
    from trainers t
    where t.status = 'published'
      and (v_origin is null
           or (t.location is not null and st_dwithin(t.location, v_origin, p_radius_miles * 1609.344))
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
