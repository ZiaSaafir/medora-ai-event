create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 100),
  role text not null default 'patient'
    check (role in ('patient', 'doctor')),
  doctor_verified_at timestamptz,
  created_at timestamptz not null default now(),
  constraint doctor_role_requires_verification check (
    (role = 'patient' and doctor_verified_at is null)
    or (role = 'doctor' and doctor_verified_at is not null)
  )
);

create table public.doctor_access_requests (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

insert into public.profiles (id, full_name, role)
select
  users.id,
  left(btrim(coalesce(users.raw_user_meta_data ->> 'full_name', '')), 100),
  'patient'
from auth.users as users
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.doctor_access_requests enable row level security;

revoke all on public.profiles from anon, authenticated;
revoke all on public.doctor_access_requests from anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.doctor_access_requests to authenticated;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can read their own doctor access request"
  on public.doctor_access_requests
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 100),
    'patient'
  );

  -- User metadata can request review, but it never assigns a role.
  if new.raw_user_meta_data ->> 'requested_account_type' = 'doctor' then
    insert into public.doctor_access_requests (user_id)
    values (new.id);
  end if;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;
grant execute on function public.handle_new_auth_user() to supabase_auth_admin;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
