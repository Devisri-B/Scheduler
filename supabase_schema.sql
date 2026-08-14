-- ============================================================
-- BULLETPROOF SUPABASE DATABASE SCHEMA & RLS POLICIES
-- Copy and paste this script into your Supabase SQL Editor and click RUN
-- ============================================================

-- 1. Create Profiles Table (Linked to Supabase Auth Users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text not null,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Remove strict unique constraint on username to prevent database registration locks
alter table public.profiles drop constraint if exists profiles_username_key;

-- 2. Create User App State Table (Schedules, Tasks, Active Timers, Floor Queue)
create table if not exists public.app_state (
  user_id uuid references auth.users on delete cascade primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Create User History Logs Table (Daily Pomodoros & Focus Records)
create table if not exists public.history_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  log_date text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, log_date)
);

-- Enable Row Level Security (RLS) on all tables for strict per-user data isolation
alter table public.profiles enable row level security;
alter table public.app_state enable row level security;
alter table public.history_logs enable row level security;

-- Row Level Security (RLS) Policies: Ensure authenticated users can only see & modify their own rows
drop policy if exists "Users can access self profile" on public.profiles;
create policy "Users can access self profile" on public.profiles for all using (auth.uid() = id);

drop policy if exists "Users can access self app_state" on public.app_state;
create policy "Users can access self app_state" on public.app_state for all using (auth.uid() = user_id);

drop policy if exists "Users can access self history_logs" on public.history_logs;
create policy "Users can access self history_logs" on public.history_logs for all using (auth.uid() = user_id);

-- Safe Auto-Create Profile Trigger: Gracefully catches any error so Auth User creation NEVER fails
create or replace function public.handle_new_user()
returns trigger as $$
declare
  profile_name text;
begin
  profile_name := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  
  insert into public.profiles (id, username, email)
  values (new.id, profile_name, new.email)
  on conflict (id) do update set username = excluded.username, email = excluded.email;
  
  return new;
exception
  when others then
    return new; -- Catch any database exception so user signup never fails!
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
