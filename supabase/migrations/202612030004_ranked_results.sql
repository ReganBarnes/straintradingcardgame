-- Only a trusted match service can publish a completed player's result.
create table public.gladiator_ranked_results (
 match_id uuid not null,
 player_id uuid not null references auth.users(id),
 nickname text not null check (length(trim(nickname)) between 1 and 24),
 fighter text not null check (fighter in ('papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp')),
 won boolean not null,
 finished_at timestamptz not null default now(),
 primary key (match_id,player_id)
);
alter table public.gladiator_ranked_results enable row level security;
revoke all on public.gladiator_ranked_results from public,anon,authenticated;
grant insert,select on public.gladiator_ranked_results to service_role;

create function public.gladiator_rankings(season boolean default false)
returns table(player_key uuid, nickname text, fighter text, wins bigint, fights bigint)
language sql stable security definer set search_path='' as $$
 with results as (
  select r.* from public.gladiator_ranked_results r
  where not season or r.finished_at >= now()-interval '30 days'
 ), names as (
  select distinct on (r.player_id) r.player_id,r.nickname from results r
  order by r.player_id,r.finished_at desc,r.match_id desc
 )
 select r.player_id,n.nickname,r.fighter,count(*) filter(where r.won),count(*)
 from results r join names n on n.player_id=r.player_id
 group by r.player_id,n.nickname,r.fighter order by r.player_id,r.fighter
$$;
revoke all on function public.gladiator_rankings(boolean) from public,anon;
grant execute on function public.gladiator_rankings(boolean) to authenticated;
