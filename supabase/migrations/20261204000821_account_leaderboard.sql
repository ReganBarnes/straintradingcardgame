create or replace function public.gladiator_rankings(season boolean default false)
returns table(player_key uuid,nickname text,fighter text,wins bigint,fights bigint)
language sql stable security definer set search_path='' as $$
 with results as (
  select r.* from public.gladiator_ranked_results r where r.finished_at<=now()
  and (not season or r.finished_at>=now()-interval '30 days')
 ), names as (
  select distinct on (player_id) player_id,nickname from results order by player_id,finished_at desc,match_id desc
 ), scores as (
  select player_id,fighter,count(*) filter (where won) as wins,count(*) as fights from results group by player_id,fighter
 )
 select coalesce(a.player_id,s.player_id),coalesce(a.account_name,n.nickname),s.fighter,coalesce(s.wins,0),coalesce(s.fights,0)
 from public.gladiator_account_names a full join scores s on a.player_id=s.player_id
 left join names n on n.player_id=s.player_id where not season or s.fights>0
$$;
