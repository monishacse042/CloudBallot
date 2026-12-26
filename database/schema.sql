create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null, student_id text default '', email text, department text default '', academic_year text default '',
  account_status text not null default 'active' check (account_status in ('active','inactive')),
  updated_at timestamptz not null default now(),
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now());
create table public.elections (
  id uuid primary key default gen_random_uuid(),
  title text not null, description text default '',
  status text not null check (status in ('upcoming','active','completed')),
  start_date date not null, end_date date not null check (end_date >= start_date),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.candidates (
  id uuid primary key default gen_random_uuid(),
  election_id uuid not null references public.elections(id) on delete cascade,
  full_name text not null, student_id text default '', email text default '',
  department text default '', academic_year text default '', position text not null, manifesto text default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.departments (id uuid primary key default gen_random_uuid(),
  department_name text not null unique, department_code text not null unique,
  created_at timestamptz not null default now());
create table public.admin_activity (id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null, description text not null, created_at timestamptz not null default now());

create function public.new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, full_name, email, student_id, department, academic_year)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Student'), new.email,
    new.raw_user_meta_data->>'student_id', new.raw_user_meta_data->>'department', new.raw_user_meta_data->>'academic_year');
  return new;
end $$;
create trigger on_auth_user after insert on auth.users for each row execute function public.new_user();
