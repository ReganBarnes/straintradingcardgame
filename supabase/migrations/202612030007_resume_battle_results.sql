alter table public.gladiator_battles add column dismissed uuid[] not null default '{}';
create or replace function public.gladiator_watch_battle(id_in uuid default null) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('id',id,'names',names,'picks',picks,'starts',starts,'ends',ends,'now',clock_timestamp(),'replay',case when id_in is not null then replay end)
 from public.gladiator_battles where auth.uid()=any(players) and starts is not null and
 (id=id_in or (id_in is null and not auth.uid()=any(dismissed) and ends>now()-interval '1 day')) order by starts desc limit 1
$$;
create or replace function public.gladiator_exit_battle(id_in uuid) returns void language plpgsql security definer set search_path='' as $$
declare room_code text;
begin
 update public.gladiator_battles set dismissed=array_append(dismissed,auth.uid()) where id=id_in and auth.uid()=any(players) and not auth.uid()=any(dismissed);
 select r.code into room_code from public.gladiator_rooms r join public.gladiator_seats s on r.code=s.code where s.player_id=auth.uid() and r.battle_id=id_in and r.expires_at>now() and s.expires_at>now() for update of r;
 if found then perform public.gladiator_lobby('leave',room_code);end if;
end $$;
