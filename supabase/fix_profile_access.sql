-- Allow authenticated members to read their own profile under RLS.
-- Admins can also read all profiles through the existing role helper.
alter table public.profiles enable row level security;
grant select on public.profiles to authenticated;
grant select on public.profiles to service_role;

drop policy if exists "profiles are visible to self" on public.profiles;
create policy "profiles are visible to self"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.current_member_role() = 'admin');
