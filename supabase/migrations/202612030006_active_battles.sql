create function public.gladiator_guard_match_seat() returns trigger language plpgsql set search_path='' as $$
begin
 if exists(select from public.gladiator_rooms r join public.gladiator_battles b on b.id=r.battle_id where r.code=new.code) then raise exception 'This battle has already started';end if;
 return new;
end $$;
create trigger gladiator_guard_match_seat before insert on public.gladiator_seats for each row execute function public.gladiator_guard_match_seat();
revoke all on function public.gladiator_guard_match_seat() from public,anon,authenticated;

create function public.gladiator_guard_active_battle() returns trigger language plpgsql set search_path='' as $$
declare u uuid;
begin
 for u in select unnest(new.players) order by 1 loop
  perform pg_advisory_xact_lock(hashtextextended(u::text,1));
  if exists(select from public.gladiator_battles b where b.id<>new.id and u=any(b.players) and (b.ends>now() or (b.ends is null and b.reserved_at>now()-interval '20 seconds'))) then raise exception 'A player is already in another battle';end if;
 end loop;
 return new;
end $$;
create trigger gladiator_guard_active_battle before insert or update of claim on public.gladiator_battles for each row execute function public.gladiator_guard_active_battle();
revoke all on function public.gladiator_guard_active_battle() from public,anon,authenticated;

create or replace function public.gladiator_public_rooms() returns table(code text,host text,mode text,players int,capacity int)
language sql stable security definer set search_path='' as $$
 select r.code,h.nickname,'Sim Battle'::text,count(s.player_id)::int,2
 from public.gladiator_rooms r join public.gladiator_seats h on h.player_id=r.host_id and h.code=r.code
 join public.gladiator_seats s on s.code=r.code and s.expires_at>now()
 where r.listed and r.expires_at>now() and not exists(select from public.gladiator_battles b where b.id=r.battle_id)
 group by r.code,h.nickname order by r.code limit 100
$$;
create function public.gladiator_battle_rewards() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('xp',coalesce(sum(xp),0),'gold',coalesce(sum(gold),0),'matches',count(*))
 from public.gladiator_ranked_results where player_id=auth.uid() and finished_at<=now()
$$;
create function public.gladiator_exit_battle(id_in uuid) returns void language plpgsql security definer set search_path='' as $$
declare room_code text;
begin
 select r.code into room_code from public.gladiator_rooms r join public.gladiator_seats s on r.code=s.code where s.player_id=auth.uid() and r.battle_id=id_in and r.expires_at>now() and s.expires_at>now() for update of r;
 if found then perform public.gladiator_lobby('leave',room_code);end if;
end $$;
revoke all on function public.gladiator_battle_rewards(), public.gladiator_exit_battle(uuid) from public,anon;
grant execute on function public.gladiator_battle_rewards(), public.gladiator_exit_battle(uuid) to authenticated;

