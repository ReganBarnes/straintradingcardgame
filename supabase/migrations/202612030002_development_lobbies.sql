create table public.gladiator_rooms (
 code text primary key check (code ~ '^[0-9]{6}$'),
 host_id uuid not null unique references auth.users(id) on delete cascade,
 listed boolean not null,
 expires_at timestamptz not null
);
create table public.gladiator_seats (
 player_id uuid primary key references auth.users(id) on delete cascade,
 code text not null references public.gladiator_rooms(code) on delete cascade,
 nickname text not null check (char_length(nickname) between 1 and 24),
 ready boolean not null default false,
 expires_at timestamptz not null
);
create index gladiator_seats_by_room on public.gladiator_seats(code);
alter table public.gladiator_rooms enable row level security;
alter table public.gladiator_seats enable row level security;
revoke all on public.gladiator_rooms, public.gladiator_seats from public,anon,authenticated;

create function public.gladiator_public_rooms() returns table(code text,host text,mode text,players int,capacity int)
language sql stable security definer set search_path='' as $$
 select r.code,h.nickname,'Sim Battle'::text,count(s.player_id)::int,2
 from public.gladiator_rooms r join public.gladiator_seats h on h.player_id=r.host_id and h.code=r.code
 join public.gladiator_seats s on s.code=r.code and s.expires_at>now()
 where r.listed and r.expires_at>now() group by r.code,h.nickname order by r.code limit 100
$$;
revoke all on function public.gladiator_public_rooms() from public,anon;
grant execute on function public.gladiator_public_rooms() to authenticated;

create function public.gladiator_lobby(action text,room_code text default null,player_name text default null,
 public_listing boolean default false,is_ready boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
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
   for attempts in 1..20 loop
    candidate:=lpad((floor(random()*1000000)::int)::text,6,'0');
    delete from public.gladiator_rooms r where r.code=candidate and r.expires_at<=now();
    insert into public.gladiator_rooms values(candidate,uid,public_listing,until_time) on conflict(code) do nothing returning * into room;
    exit when found;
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
end $$;
revoke all on function public.gladiator_lobby(text,text,text,boolean,boolean) from public,anon;
grant execute on function public.gladiator_lobby(text,text,text,boolean,boolean) to authenticated;
