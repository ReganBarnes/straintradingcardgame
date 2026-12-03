alter table public.gladiator_rooms add column battle_id uuid not null default gen_random_uuid();
alter table public.gladiator_seats add column fighter text;
create table public.gladiator_battles(
 id uuid primary key, players uuid[] not null, names text[] not null, picks text[] not null,
 claim uuid not null, reserved_at timestamptz not null default now(), starts timestamptz, ends timestamptz, replay text
);
alter table public.gladiator_battles enable row level security;
revoke all on public.gladiator_battles from public,anon,authenticated;
create index gladiator_battles_expiry on public.gladiator_battles(reserved_at);
alter table public.gladiator_ranked_results add column xp integer not null default 0, add column gold integer not null default 0;

create function public.gladiator_battle_room(code_in text, pick_in text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r public.gladiator_rooms%rowtype; u uuid:=auth.uid(); me public.gladiator_seats%rowtype; b public.gladiator_battles%rowtype; roster jsonb; first_picker uuid;
begin
 select * into r from public.gladiator_rooms where code=code_in and expires_at>now() for update;
 select * into me from public.gladiator_seats where player_id=u and code=r.code and expires_at>now();
 if me.player_id is null then raise exception 'Lobby closed or expired'; end if;
 select * into b from public.gladiator_battles where id=r.battle_id;
 if (select count(*) from public.gladiator_seats where code=r.code and expires_at>now())=2 then
  select player_id into first_picker from public.gladiator_seats where code=r.code and expires_at>now()
  order by md5(r.battle_id::text||player_id::text) limit 1;
 end if;
 if pick_in is not null then
  if first_picker is null then raise exception 'Waiting for a second player';end if;
  if first_picker<>u and not exists(select from public.gladiator_seats where player_id=first_picker and fighter is not null) then raise exception 'Waiting for the first player to pick';end if;
  if me.ready or b.id is not null then raise exception 'Cancel ready before changing fighter';end if;
  if pick_in not in ('papa-herb','shroomette','ganjalf','greenbeard','budette','lady-haze','purple-haze','alfredo-hemp') then raise exception 'Unknown gladiator';end if;
  if exists(select from public.gladiator_seats where code=r.code and player_id<>u and expires_at>now() and fighter=pick_in) then raise exception 'That gladiator is already taken';end if;
  update public.gladiator_seats set fighter=pick_in where player_id=u;
 end if;
 select jsonb_agg(jsonb_build_object('self',player_id=u,'pick',fighter,'ready',ready) order by (player_id=r.host_id) desc) into roster from public.gladiator_seats where code=r.code and expires_at>now();
 return jsonb_build_object('players',roster,'canPick',first_picker=u or exists(select from public.gladiator_seats where player_id=first_picker and fighter is not null),'match',case when u=any(b.players) and b.starts is not null then b.id end);
end $$;

create function public.gladiator_prepare_battle(code_in text, host_in uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare r public.gladiator_rooms%rowtype; b public.gladiator_battles%rowtype; ids uuid[]; n text[]; picks text[]; token uuid:=gen_random_uuid();
begin
 select * into r from public.gladiator_rooms where code=code_in and host_id=host_in and expires_at>now() for update;
 if r.code is null then raise exception 'Only the current host can start this battle';end if;
 select * into b from public.gladiator_battles where id=r.battle_id for update;
 if b.starts is not null then return jsonb_build_object('match',b.id);end if;
 if b.reserved_at>now()-interval '20 seconds' then raise exception 'Battle is being prepared';end if;
 select array_agg(player_id order by player_id=r.host_id desc),array_agg(nickname order by player_id=r.host_id desc),array_agg(fighter order by player_id=r.host_id desc) into ids,n,picks
 from public.gladiator_seats where code=r.code and ready and fighter is not null and expires_at>now();
 if cardinality(ids) is distinct from 2 or ids[1]<>host_in or picks[1]=picks[2] then raise exception 'Both players must pick different gladiators and ready up';end if;
 delete from public.gladiator_battles where id in (select id from public.gladiator_battles where reserved_at<now()-interval '1 day' order by reserved_at limit 20);
 insert into public.gladiator_battles(id,players,names,picks,claim) values(r.battle_id,ids,n,picks,token)
 on conflict(id) do update set claim=excluded.claim,players=excluded.players,names=excluded.names,picks=excluded.picks,reserved_at=now();
 return jsonb_build_object('match',r.battle_id,'claim',token,'picks',picks);
end $$;

create function public.gladiator_publish_battle(id_in uuid,claim_in uuid,winner_in integer,duration_in double precision,replay_in text)
returns void language plpgsql security definer set search_path='' as $$
declare b public.gladiator_battles%rowtype; t timestamptz:=clock_timestamp()+interval '5 seconds';
begin
 if winner_in not in (0,1) or duration_in not between 0.01 and 300 or length(replay_in) not between 1 and 4000000 then raise exception 'Invalid match result';end if;
 update public.gladiator_battles set starts=t,ends=t+duration_in*interval '1 second',replay=replay_in where id=id_in and claim=claim_in and starts is null returning * into b;
 if not found then raise exception 'Match expired or already committed';end if;
 insert into public.gladiator_ranked_results(match_id,player_id,nickname,fighter,won,finished_at,xp,gold)
 select b.id,b.players[i],b.names[i],b.picks[i],i=winner_in+1,b.ends,case when i=winner_in+1 then 100 else 75 end,case when i=winner_in+1 then 100 else 75 end from generate_series(1,2) i;
end $$;

create function public.gladiator_watch_battle(id_in uuid default null) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',id,'names',names,'picks',picks,'starts',starts,'ends',ends,'now',clock_timestamp(),'replay',case when id_in is not null then replay end)
 from public.gladiator_battles where auth.uid()=any(players) and starts is not null and
 (id=id_in or (id_in is null and ends>now())) order by starts desc limit 1
$$;
revoke all on function public.gladiator_prepare_battle(text,uuid),public.gladiator_publish_battle(uuid,uuid,integer,double precision,text) from public,anon,authenticated;
grant execute on function public.gladiator_prepare_battle(text,uuid),public.gladiator_publish_battle(uuid,uuid,integer,double precision,text) to service_role;
revoke all on function public.gladiator_battle_room(text,text),public.gladiator_watch_battle(uuid) from public,anon;
grant execute on function public.gladiator_battle_room(text,text),public.gladiator_watch_battle(uuid) to authenticated;
create or replace function public.gladiator_rankings(season boolean default false)
returns table(player_key uuid, nickname text, fighter text, wins bigint, fights bigint)
language sql stable security definer set search_path='' as $$
 with results as (
  select r.* from public.gladiator_ranked_results r
  where r.finished_at<=now() and (not season or r.finished_at >= now()-interval '30 days')
 ), names as (
  select distinct on (r.player_id) r.player_id,r.nickname from results r
  order by r.player_id,r.finished_at desc,r.match_id desc
 )
 select r.player_id,n.nickname,r.fighter,count(*) filter(where r.won),count(*)
 from results r join names n on n.player_id=r.player_id
 group by r.player_id,n.nickname,r.fighter order by r.player_id,r.fighter
$$;

