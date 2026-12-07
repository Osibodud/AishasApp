-- Beat for Us: Phase 3 schema. Run once in the Supabase SQL editor (dev project first).

-- ---------- paid_users: server-only allowlist ----------
create table public.paid_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email))),
  purchase_platform text,
  created_at timestamptz not null default now()
);
alter table public.paid_users enable row level security;
revoke all on public.paid_users from anon, authenticated;

-- ---------- paid check (SECURITY DEFINER avoids RLS recursion on paid_users) ----------
create or replace function public.is_paid() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.paid_users p
    where p.email = lower(btrim(coalesce(auth.jwt() ->> 'email', '')))
  );
$$;
revoke execute on function public.is_paid() from public, anon;
grant execute on function public.is_paid() to authenticated;

-- ---------- user_profiles ----------
create table public.user_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  active_session_token text,
  undertone text check (undertone in ('Warm', 'Cool', 'Neutral', 'Olive')),
  skin_type text check (skin_type in ('Dry', 'Oily', 'Combination', 'Normal')),
  is_sensitive boolean not null default false,
  is_acne_prone boolean not null default false,
  face_shape text check (face_shape in ('Round', 'Square', 'Heart', 'Oval', 'Long', 'Diamond')),
  shade_notes jsonb not null default '[]',
  checklist_state jsonb not null default '{}',
  prep_routine_state jsonb not null default '{}'
);
alter table public.user_profiles enable row level security;
create policy "own profile: select" on public.user_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own profile: update" on public.user_profiles
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.user_profiles from anon, authenticated;
grant select on public.user_profiles to authenticated;
-- Column-level: users can never rewrite their own user_id or email.
grant update (active_session_token, undertone, skin_type, is_sensitive, is_acne_prone,
              face_shape, shade_notes, checklist_state, prep_routine_state)
  on public.user_profiles to authenticated;

-- A profile row is created server-side on signup, so the client never needs INSERT.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.user_profiles (user_id, email)
  values (new.id, lower(btrim(new.email)));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill users created before this migration (e.g. the spike test user).
insert into public.user_profiles (user_id, email)
select id, lower(btrim(email)) from auth.users where email is not null
on conflict (user_id) do nothing;

-- ---------- guide content (paid + authenticated only) ----------
create table public.guide_modules (
  slug text primary key,
  title text not null,
  sort_order integer not null,
  body jsonb not null default '[]'
);
alter table public.guide_modules enable row level security;
create policy "paid users read modules" on public.guide_modules
  for select to authenticated using ((select public.is_paid()));
revoke all on public.guide_modules from anon, authenticated;
grant select on public.guide_modules to authenticated;

create table public.videos (
  key text primary key,
  module_slug text,
  youtube_id text not null,
  thumb_path text,
  aspect text not null default '9:16'
);
alter table public.videos enable row level security;
create policy "paid users read videos" on public.videos
  for select to authenticated using ((select public.is_paid()));
revoke all on public.videos from anon, authenticated;
grant select on public.videos to authenticated;

-- ---------- bouncer: Before User Created hook ----------
-- Enable in Dashboard: Authentication -> Hooks -> Before User Created -> Postgres function
-- -> public.hook_before_user_created
create or replace function public.hook_before_user_created(event jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from public.paid_users
    where email = lower(btrim(event -> 'user' ->> 'email'))
  ) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'not_a_buyer'));
end;
$$;
grant execute on function public.hook_before_user_created to supabase_auth_admin;
revoke execute on function public.hook_before_user_created from authenticated, anon, public;
