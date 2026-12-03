CREATE OR REPLACE FUNCTION public.gladiator_lobby(action text, room_code text DEFAULT NULL::text, player_name text DEFAULT NULL::text, public_listing boolean DEFAULT false, is_ready boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 uid uuid := auth.uid();
 room public.gladiator_rooms%rowtype;
 seat_code text; nickname_value text := left(btrim(coalesce(player_name,'')),24);
 until_time timestamptz := now()+interval '2 minutes';
 candidate text; attempts int;
begin
 if uid is null then raise exception 'Sign in first'; end if;
 if action is null or action not in ('create','join','resume','poll','ready','leave') then raise exception 'Unknown lobby action';end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
 select s.code into seat_code from public.gladiator_seats s where s.player_id=uid;
 if seat_code is not null then
  select * into room from public.gladiator_rooms r where r.code=seat_code for update;
  if room.expires_at<=now() then delete from public.gladiator_rooms r where r.code=seat_code;seat_code:=null;
  elsif not exists(select 1 from public.gladiator_seats s where s.player_id=uid and s.expires_at>now()) then
   delete from public.gladiator_seats s where s.player_id=uid;seat_code:=null;
  end if;
 end if;
 if action='resume' and seat_code is null then return null;end if;
 if action in ('poll','ready','leave') and (seat_code is null or seat_code is distinct from room_code) then raise exception 'Lobby closed or expired';end if;
 if action='leave' then
  if room.host_id=uid then delete from public.gladiator_rooms r where r.code=seat_code;
  else delete from public.gladiator_seats s where s.player_id=uid;end if;
  return null;
 end if;
 if action='join' and seat_code is not null and seat_code is distinct from room_code then raise exception 'Leave your current lobby first';end if;
 if action='create' and seat_code is not null and room.host_id<>uid then raise exception 'Leave your current lobby first';end if;
 if action in ('create','join') and seat_code is null then
  if nickname_value='' then raise exception 'Enter a player name';end if;
  if action='create' then
   if room_code is not null and room_code !~ '^[0-9]{6}$' then raise exception 'Use a six-digit room code'; end if;
   for attempts in 1..20 loop
    candidate:=coalesce(room_code,lpad((floor(random()*1000000)::int)::text,6,'0'));
    delete from public.gladiator_rooms r where r.code=candidate and r.expires_at<=now();
    insert into public.gladiator_rooms values(candidate,uid,public_listing,until_time) on conflict(code) do nothing returning * into room;
    exit when found;
    if room_code is not null then raise exception 'This code is already in use'; end if;
   end loop;
   if room.code is null then raise exception 'Try hosting again';end if;
  else
   select * into room from public.gladiator_rooms r where r.code=room_code and r.expires_at>now() for update;
   if room.code is null then raise exception 'Code invalid or lobby expired';end if;
   delete from public.gladiator_seats s where s.code=room.code and s.expires_at<=now();
   if (select count(*) from public.gladiator_seats s where s.code=room.code)>=2 then raise exception 'Lobby is full';end if;
  end if;
  seat_code:=room.code;
  insert into public.gladiator_seats values(uid,seat_code,nickname_value,false,until_time);
 end if;
 if room.host_id=uid then update public.gladiator_rooms r set expires_at=until_time where r.code=seat_code;end if;
 update public.gladiator_seats s set expires_at=until_time,ready=case when action='ready' then is_ready else s.ready end where s.player_id=uid;
 return jsonb_build_object('code',seat_code,'public',room.listed,'players',(
  select jsonb_agg(jsonb_build_object('name',s.nickname,'host',s.player_id=room.host_id,'self',s.player_id=uid,'ready',s.ready)
    order by (s.player_id=room.host_id) desc,s.player_id)
  from public.gladiator_seats s where s.code=seat_code and s.expires_at>now()));
end $function$
;
