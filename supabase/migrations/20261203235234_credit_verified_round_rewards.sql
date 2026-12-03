create table public.gladiator_round_rewards (
 match_id uuid not null, player_id uuid not null references auth.users(id) on delete cascade,
 fighter text not null, mode text not null check(mode in ('ranked','career','beast')),
 amount integer not null check(amount between 0 and 225), available_at timestamptz not null default now(),
 primary key(match_id,player_id)
);
alter table public.gladiator_round_rewards enable row level security;
revoke all on public.gladiator_round_rewards from public,anon,authenticated;
create index gladiator_round_rewards_owner on public.gladiator_round_rewards(player_id,available_at);
create function public.gladiator_round_result(key_in text,match_in uuid, players_in uuid[],picks_in text[],winner_in integer, eliminations_in integer[],mode_in text)
returns void language plpgsql security definer set search_path='' as $$
declare n integer:=cardinality(players_in);i integer;reward integer;
begin
 if not exists(select from public.gladiator_match_servers where key_hash=encode(pg_catalog.sha256(convert_to(key_in,'UTF8')),'hex')) then raise exception 'Unknown match server';end if;
 if n is null or n not between 1 and 8 or mode_in is null or mode_in not in ('ranked','career','beast') or (mode_in<>'beast' and n<2) or winner_in is null or winner_in not between -1 and n-1 or cardinality(picks_in) is distinct from n or cardinality(eliminations_in) is distinct from n or (select count(distinct u) from unnest(players_in) u)<>n or (select count(*) from public.gladiator_account_names where player_id=any(players_in))<>n or exists(select from unnest(picks_in) p where p is null or p not in ('papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp')) or exists(select from unnest(eliminations_in) k where k is null or k not between 0 and n-1) or (select sum(k) from unnest(eliminations_in) k)>n then raise exception 'Invalid match result';end if;
 for i in 1..n loop
  reward:=case when mode_in='beast' then 10 else 25*eliminations_in[i]+case when i=winner_in+1 then 50 else 0 end end;
  insert into public.gladiator_round_rewards(match_id,player_id,fighter,mode,amount) values(match_in,players_in[i],picks_in[i],mode_in,reward) on conflict do nothing;
  if found and mode_in='ranked' and winner_in>=0 then
   insert into public.gladiator_ranked_results(match_id,player_id,nickname,fighter,won,xp,gold) select match_in,players_in[i],account_name,picks_in[i],i=winner_in+1,reward,reward from public.gladiator_account_names where player_id=players_in[i] on conflict do nothing;
  end if;
 end loop;
end $$;
revoke all on function public.gladiator_round_result(text,uuid,uuid[],text[],integer,integer[],text) from public,authenticated;
grant execute on function public.gladiator_round_result(text,uuid,uuid[],text[],integer,integer[],text) to anon;
create or replace function public.gladiator_battle_rewards() returns jsonb language sql stable security definer set search_path='' as $$
 with current_rewards as (select * from public.gladiator_round_rewards where player_id=auth.uid() and available_at<=now()),
 old_results as (select r.xp,r.gold from public.gladiator_ranked_results r where r.player_id=auth.uid() and r.finished_at<=now() and not exists(select from current_rewards c where c.match_id=r.match_id)),
 totals as (select amount as xp,amount as gold from current_rewards union all select * from old_results)
 select jsonb_build_object('xp',coalesce(sum(xp),0),'gold',coalesce(sum(gold),0),'matches',count(*),'fighters',coalesce((select jsonb_object_agg(fighter,total) from (select fighter,sum(amount) total from current_rewards group by fighter) f),'{}'::jsonb)) from totals
$$;
create or replace function public.gladiator_publish_battle(id_in uuid,claim_in uuid,winner_in integer,duration_in double precision,replay_in text)
returns void language plpgsql security definer set search_path='' as $$
declare b public.gladiator_battles%rowtype; t timestamptz:=clock_timestamp()+interval '5 seconds';
begin
 if winner_in not in (0,1) or duration_in not between 0.01 and 300 or length(replay_in) not between 1 and 4000000 then raise exception 'Invalid match result';end if;
 update public.gladiator_battles set starts=t,ends=t+duration_in*interval '1 second',replay=replay_in where id=id_in and claim=claim_in and starts is null returning * into b;
 if not found then raise exception 'Match expired or already committed';end if;
 insert into public.gladiator_ranked_results(match_id,player_id,nickname,fighter,won,finished_at,xp,gold)
 select b.id,b.players[i],b.names[i],b.picks[i],i=winner_in+1,b.ends,case when i=winner_in+1 then 75 else 0 end,case when i=winner_in+1 then 75 else 0 end from generate_series(1,2) i;
 insert into public.gladiator_round_rewards(match_id,player_id,fighter,mode,amount,available_at)
 select b.id,b.players[i],b.picks[i],'ranked',case when i=winner_in+1 then 75 else 0 end,b.ends from generate_series(1,2) i;
end $$;
