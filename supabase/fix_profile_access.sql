-- Allow authenticated members to read their own profile under RLS.
-- Admins can also read all profiles through the existing role helper.
alter table public.profiles enable row level security;
grant usage on schema public to anon, authenticated, service_role;
grant select on public.departments, public.news, public.programs, public.program_tasks, public.site_settings to anon, authenticated;
grant select on public.profiles to authenticated, service_role;
grant all privileges on public.departments, public.profiles, public.news, public.programs, public.program_tasks, public.aspirations, public.site_settings to service_role;

drop policy if exists "profiles are visible to self" on public.profiles;
create policy "profiles are visible to self"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.current_member_role() = 'admin');
