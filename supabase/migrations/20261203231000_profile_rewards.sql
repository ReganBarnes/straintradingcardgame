create table public.gladiator_profile_rewards (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 best integer[] not null default '{0,0,0,0}',
 owned integer[] not null default '{}',
 portrait integer, border integer
);
alter table public.gladiator_profile_rewards enable row level security;
revoke all on public.gladiator_profile_rewards from public, anon, authenticated;

create function public.gladiator_cosmetics(action_in text default 'read', item_in integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid();
 state public.gladiator_profile_rewards;
 progress integer[];
 earned integer;
begin
 if uid is null then raise exception 'Sign in first'; end if;
 insert into public.gladiator_profile_rewards(owner_id) values(uid) on conflict do nothing;
 select * into strict state from public.gladiator_profile_rewards where owner_id=uid for update;
 with ranked as (
  select fighter, count(*) as fights, count(*) filter(where won) as wins
  from public.gladiator_ranked_results where player_id=uid group by fighter
 ), career as (
  select e.key as fighter,
   case when (e.value->>'fights') ~ '^[0-9]{1,7}$' then (e.value->>'fights')::integer else 0 end as fights,
   case when (e.value->>'wins') ~ '^[0-9]{1,7}$' then (e.value->>'wins')::integer else 0 end as wins
  from public.gladiator_cloud_saves s cross join lateral jsonb_each(case when jsonb_typeof(s.portable#>'{careers,accounts,0,characters}')='object' then s.portable#>'{careers,accounts,0,characters}' else '{}'::jsonb end) e
  where s.owner_id=uid and e.key in ('papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp')
 ), totals as (
  select greatest(coalesce(r.fights,0),coalesce(c.fights,0)) as fights,greatest(coalesce(r.wins,0),least(c.wins,c.fights),0) as wins
  from ranked r full join career c using(fighter)
 )
 select array[greatest(state.best[1],sum(fights)),greatest(state.best[2],sum(wins)),greatest(state.best[3],max(wins)),greatest(state.best[4],count(*) filter(where wins>=10))]::integer[] into progress from totals;
 select count(*) into earned from (values
 (1,50),(1,100),(1,200),(1,350),(1,500),
 (2,25),(2,50),(2,100),(2,175),(2,250),
 (3,20),(3,40),(3,70),(3,110),(3,160),
 (4,2),(4,3),(4,4),(4,6),(4,8)) as thresholds(metric,goal) where progress[metric]>=goal;
 if action_in='pick' then
  if item_in is null or item_in not between 0 and 19 then raise exception 'Unknown reward'; end if;
  if not item_in=any(state.owned) then
   if cardinality(state.owned)>=earned then raise exception 'Earn another achievement first'; end if;
   state.owned:=array_append(state.owned,item_in);
  end if;
 elsif action_in='equip' then
  if item_in is null or not item_in=any(state.owned) then raise exception 'Unlock this reward first'; end if;
 elsif action_in='clearPortrait' then state.portrait:=null;
 elsif action_in='clearBorder' then state.border:=null;
 elsif action_in is distinct from 'read' then raise exception 'Unknown action';
 end if;
 if action_in in ('pick','equip') then
  if item_in<10 then state.portrait:=item_in;else state.border:=item_in;end if;
 end if;
 update public.gladiator_profile_rewards set best=progress,owned=state.owned,portrait=state.portrait,border=state.border where owner_id=uid;
 return jsonb_build_object('best',progress,'owned',state.owned,'portrait',state.portrait,'border',state.border,'picks',earned-cardinality(state.owned));
end $$;
revoke all on function public.gladiator_cosmetics(text,integer) from public, anon;
grant execute on function public.gladiator_cosmetics(text,integer) to authenticated;
