-- Reformer Pilates as its own specialism. Trainers are tagged when the bio we wrote from their own website mentions reformer classes.
insert into public.training_styles (slug, name) values ('reformer-pilates', 'Reformer Pilates') on conflict (slug) do nothing;

insert into public.trainer_styles (trainer_id, style_slug)
select t.id, 'reformer-pilates' from public.trainers t
where concat_ws(' ', t.name, t.business_name, t.headline, t.bio) ilike '%reformer%'
on conflict do nothing;
