create table public.gladiator_cloud_saves (
  owner_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  portable jsonb not null check (
    jsonb_typeof(portable) = 'object' and
    (portable->>'format' = 'Papaherb Gladiators local career' and portable->>'schema' = '1'
     and portable#>>'{careers,schema}' = '1'
     and jsonb_typeof(portable#>'{careers,accounts}') = 'array'
     and jsonb_array_length(portable#>'{careers,accounts}') = 1) is true and
    octet_length(portable::text) <= 1048576
  )
);
alter table public.gladiator_cloud_saves enable row level security;
revoke all on public.gladiator_cloud_saves from public, anon, authenticated;
grant select on public.gladiator_cloud_saves to authenticated;
grant insert (portable), update (portable) on public.gladiator_cloud_saves to authenticated;
create policy "Read own backup" on public.gladiator_cloud_saves for select to authenticated using (owner_id = (select auth.uid()));
create policy "Create own backup" on public.gladiator_cloud_saves for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Update own backup" on public.gladiator_cloud_saves for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create function public.gladiator_stamp_backup() returns trigger language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := clock_timestamp();
  return new;
end;
$$;
revoke all on function public.gladiator_stamp_backup() from public, anon, authenticated;
create trigger stamp_backup before update on public.gladiator_cloud_saves for each row execute function public.gladiator_stamp_backup();
