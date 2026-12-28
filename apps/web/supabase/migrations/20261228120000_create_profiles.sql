-- Gives every account a user ID and a world ID: unique, alphanumeric and fixed.
-- Run once in the Supabase SQL editor.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  user_id text not null unique check (user_id ~ '^U[A-Z0-9]{9}$'),
  world_id text not null unique check (world_id ~ '^W[A-Z0-9]{9}$'),
  created_at timestamptz not null default now()
);

-- People can read their own IDs. Nobody can change them through the API.
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

-- A prefix and nine random characters, without I, O, 0 and 1, which look alike.
create function public.random_public_id(prefix text) returns text
language sql volatile set search_path = ''
as $$
  select prefix || string_agg(
    substr(
      'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
      1 + get_byte(bytes, position) % 32,
      1
    ),
    ''
  )
  from (select extensions.gen_random_bytes(9) as bytes) as random,
    generate_series(0, 8) as position;
$$;

create function public.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  loop
    begin
      insert into public.profiles (id, user_id, world_id)
      values (
        new.id,
        public.random_public_id('U'),
        public.random_public_id('W')
      );
      return new;
    exception when unique_violation then
      -- An ID was taken already, so try new ones.
    end;
  end loop;
end;
$$;

revoke execute on function public.random_public_id(text) from public, anon, authenticated;
revoke execute on function public.create_profile() from public, anon, authenticated;

create trigger create_profile_for_new_user
  after insert on auth.users
  for each row execute function public.create_profile();

-- Accounts that were made before this script.
insert into public.profiles (id, user_id, world_id)
select id, public.random_public_id('U'), public.random_public_id('W')
from auth.users;
