-- BEM FTIK MVP schema. Run in Supabase SQL Editor before connecting the app.
create extension if not exists pgcrypto;

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text,
  full_name text not null default '',
  role text not null default 'member' check (role in ('member', 'department_head', 'admin')),
  department_id uuid references public.departments(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists username text;
create unique index if not exists profiles_username_unique on public.profiles(username) where username is not null;
update public.profiles p
set username = left(regexp_replace(lower(split_part(u.email, '@', 1)), '[^a-z0-9._-]', '-', 'g'), 22) || '-' || left(p.id::text, 6)
from auth.users u
where p.id = u.id and p.username is null;

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null,
  body text not null default '',
  category text not null default 'Kabar BEM',
  cover_color text not null default 'orange',
  department_id uuid references public.departments(id) on delete set null,
  author_id uuid not null references public.profiles(id) on delete restrict,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  department_id uuid not null references public.departments(id) on delete restrict,
  starts_at date not null,
  ends_at date,
  status text not null default 'planned' check (status in ('planned', 'ongoing', 'completed', 'cancelled')),
  progress integer not null default 0 check (progress between 0 and 100),
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table if not exists public.program_tasks (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs(id) on delete cascade,
  title text not null,
  description text not null default '',
  assigned_to uuid references public.profiles(id) on delete set null,
  due_at date,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.aspirations (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique check (tracking_code ~ '^[A-F0-9]{10}$'),
  category text not null default 'Umum',
  message text not null check (char_length(message) between 20 and 3000),
  status text not null default 'received' check (status in ('received', 'in_review', 'done')),
  admin_response text,
  handled_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create or replace function public.current_member_role()
returns text language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.current_department_id()
returns uuid language sql stable security definer set search_path = public
as $$ select department_id from public.profiles where id = auth.uid() $$;

create or replace function public.create_member_profile()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, username, full_name, role)
  values(new.id, coalesce(nullif(lower(new.raw_user_meta_data->>'username'), ''), left(regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9._-]', '-', 'g'), 22) || '-' || left(new.id::text, 6)), coalesce(new.raw_user_meta_data->>'full_name', ''), 'member')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute procedure public.create_member_profile();

create or replace function public.refresh_program_progress()
returns trigger language plpgsql security definer set search_path = public
as $$
declare target_program uuid; task_total integer; task_done integer;
begin
  if tg_op = 'DELETE' then target_program := old.program_id;
  else target_program := new.program_id;
  end if;
  select count(*), count(*) filter (where status = 'done')
    into task_total, task_done from public.program_tasks where program_id = target_program;
  update public.programs set progress = case when task_total = 0 then 0 else round(task_done * 100.0 / task_total)::integer end, updated_at = now()
    where id = target_program;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

drop trigger if exists on_program_task_progress on public.program_tasks;
create trigger on_program_task_progress after insert or update or delete on public.program_tasks
for each row execute procedure public.refresh_program_progress();

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.news enable row level security;
alter table public.programs enable row level security;
alter table public.program_tasks enable row level security;
alter table public.aspirations enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "departments are public" on public.departments;
create policy "departments are public" on public.departments for select using (true);
drop policy if exists "profiles are visible to self" on public.profiles;
create policy "profiles are visible to self" on public.profiles for select to authenticated using (id = auth.uid() or public.current_member_role() = 'admin');
drop policy if exists "published news is public" on public.news;
create policy "published news is public" on public.news for select using (status = 'published' or public.current_member_role() = 'admin' or (public.current_member_role() = 'department_head' and department_id = public.current_department_id()));
drop policy if exists "programs are public" on public.programs;
create policy "programs are public" on public.programs for select using (true);
drop policy if exists "program tasks are public" on public.program_tasks;
create policy "program tasks are public" on public.program_tasks for select using (true);
drop policy if exists "site profile is public" on public.site_settings;
create policy "site profile is public" on public.site_settings for select using (key in ('vision', 'mission', 'term_label'));
-- Aspirations intentionally have no anon/authenticated table policy. Server actions use the service role only.

insert into public.site_settings(key, value) values
  ('vision', ''),
  ('mission', ''),
  ('term_label', 'Periode berjalan')
on conflict (key) do nothing;

-- Explicit table privileges for the app roles. RLS policies still control
-- which rows anon/authenticated can read; service_role is server-only.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.departments, public.news, public.programs, public.program_tasks, public.site_settings to anon, authenticated;
grant select on public.profiles to authenticated;
grant all privileges on public.departments, public.profiles, public.news, public.programs, public.program_tasks, public.aspirations, public.site_settings to service_role;
