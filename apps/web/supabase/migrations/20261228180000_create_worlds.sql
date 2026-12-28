-- Keeps one saved world for each account. Needs the profiles script first.
-- Run once in the Supabase SQL editor.

create table public.worlds (
  world_id text primary key
    references public.profiles (world_id) on delete cascade,
  save jsonb not null check (octet_length(save::text) <= 262144),
  -- Goes up by one with every save, so an old copy can't replace a newer one.
  revision integer not null default 1,
  saved_at timestamptz not null default now()
);

-- People can read their own world. Saving goes through the function below.
alter table public.worlds enable row level security;
revoke all on public.worlds from anon, authenticated;
grant select on public.worlds to authenticated;

create policy "Users can read their own world"
  on public.worlds for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.world_id = worlds.world_id
        and profiles.id = (select auth.uid())
    )
  );

-- Saves a world and gives its new revision. Gives null, and changes nothing,
-- when someone else saved it after the expected revision. That is 0 for a
-- world that was never saved.
create function public.save_world(
  target_world_id text,
  new_save jsonb,
  expected_revision integer
) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  new_revision integer;
begin
  if not exists (
    select 1 from public.profiles
    where profiles.id = (select auth.uid())
      and profiles.world_id = target_world_id
  ) then
    raise exception 'This is not your world' using errcode = '42501';
  end if;

  if expected_revision = 0 then
    insert into public.worlds (world_id, save)
    values (target_world_id, new_save)
    on conflict (world_id) do nothing
    returning worlds.revision into new_revision;
  else
    update public.worlds
    set save = new_save, revision = worlds.revision + 1, saved_at = now()
    where worlds.world_id = target_world_id
      and worlds.revision = expected_revision
    returning worlds.revision into new_revision;
  end if;
  return new_revision;
end;
$$;

revoke execute on function public.save_world(text, jsonb, integer)
  from public, anon;
grant execute on function public.save_world(text, jsonb, integer)
  to authenticated;
