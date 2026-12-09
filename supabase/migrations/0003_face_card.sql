-- Face Card sync. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run twice. Touches only two new columns on user_profiles and adds two functions;
-- it does not change any existing policy, so nobody gains the ability to edit other columns.

alter table public.user_profiles
  add column if not exists face_card jsonb,
  add column if not exists face_card_updated_at timestamptz;

-- Read my own Face Card (null if none saved yet).
create or replace function public.get_face_card()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select face_card from public.user_profiles where user_id = auth.uid();
$$;

-- Save my own Face Card. Refuses anything over about 20 KB.
create or replace function public.save_face_card(card jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  if card is null or pg_column_size(card) > 20000 then
    raise exception 'face card missing or too large';
  end if;
  update public.user_profiles
     set face_card = card, face_card_updated_at = now()
   where user_id = auth.uid();
end;
$$;

revoke all on function public.get_face_card() from public, anon;
revoke all on function public.save_face_card(jsonb) from public, anon;
grant execute on function public.get_face_card() to authenticated;
grant execute on function public.save_face_card(jsonb) to authenticated;
