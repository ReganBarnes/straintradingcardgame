create table public.gladiator_match_servers (key_hash text primary key);
alter table public.gladiator_match_servers enable row level security;
revoke all on public.gladiator_match_servers from public, anon, authenticated;
create function public.gladiator_live_result(key_in text, match_in uuid, players_in uuid[], picks_in text[], winner_in integer)
returns void language plpgsql security definer set search_path='' as $$
declare n integer:=cardinality(players_in);
begin
 if not exists(select from public.gladiator_match_servers where key_hash=encode(pg_catalog.sha256(convert_to(key_in,'UTF8')),'hex')) then raise exception 'Unknown match server';end if;
 if n is null or n not between 2 and 8 or cardinality(picks_in) is distinct from n or winner_in is null or winner_in not between 0 and n-1 or (select count(distinct u) from unnest(players_in) u)<>n or (select count(distinct p) from unnest(picks_in) p)<>n or (select count(*) from public.gladiator_account_names where player_id=any(players_in))<>n then raise exception 'Invalid match roster';end if;
 insert into public.gladiator_ranked_results(match_id,player_id,nickname,fighter,won,xp,gold)
 select match_in,players_in[i],p.account_name,picks_in[i],i=winner_in+1,case when i=winner_in+1 then 30 else 12 end,case when i=winner_in+1 then 18 else 6 end
 from generate_series(1,n) i join public.gladiator_account_names p on p.player_id=players_in[i]
 on conflict(match_id,player_id) do nothing;
end $$;
revoke all on function public.gladiator_live_result(text,uuid,uuid[],text[],integer) from public;
grant execute on function public.gladiator_live_result(text,uuid,uuid[],text[],integer) to anon;
