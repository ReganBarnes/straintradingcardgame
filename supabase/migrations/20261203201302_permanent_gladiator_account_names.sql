create table public.gladiator_account_names (
 player_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 account_name text not null check (account_name = btrim(account_name) and char_length(account_name) between 2 and 24 and account_name !~ '[[:cntrl:]]')
);
create unique index gladiator_account_names_unique on public.gladiator_account_names(lower(account_name));
alter table public.gladiator_account_names enable row level security;
revoke all on public.gladiator_account_names from public, anon, authenticated;
grant select, insert(account_name) on public.gladiator_account_names to authenticated;
create policy read_own_name on public.gladiator_account_names for select to authenticated using (player_id=(select auth.uid()));
create policy claim_own_name on public.gladiator_account_names for insert to authenticated with check (player_id=(select auth.uid()));

create function public.gladiator_seat_account_name() returns trigger language plpgsql set search_path='' as $$
begin
 new.nickname := coalesce((select p.account_name from public.gladiator_account_names p where p.player_id=new.player_id),new.nickname);
 return new;
end $$;
revoke all on function public.gladiator_seat_account_name() from public, anon, authenticated;
create trigger gladiator_seat_account_name before insert or update of nickname on public.gladiator_seats for each row execute function public.gladiator_seat_account_name();

create or replace function public.gladiator_rankings(season boolean default false)
returns table(player_key uuid, nickname text, fighter text, wins bigint, fights bigint)
language sql stable security definer set search_path='' as $$
 with results as (
  select r.* from public.gladiator_ranked_results r
  where not season or r.finished_at >= now()-interval '30 days'
 ), names as (
  select distinct on (r.player_id) r.player_id,coalesce(p.account_name,r.nickname) as nickname
  from results r left join public.gladiator_account_names p on p.player_id=r.player_id
  order by r.player_id,r.finished_at desc,r.match_id desc
 )
 select r.player_id,n.nickname,r.fighter,count(*) filter(where r.won),count(*)
 from results r join names n on n.player_id=r.player_id
 group by r.player_id,n.nickname,r.fighter order by r.player_id,r.fighter
$$;
