-- Security hardening.
-- All writes to users and invite_codes go through server routes that use the
-- service role key, which bypasses RLS and these grants. These changes only
-- limit what a browser can do directly with the public anon key.

-- invite_codes ---------------------------------------------------------------

-- This policy let anyone holding the anon key list every invite code, plus
-- the user ids that created and used them. Validation already happens
-- server-side in /api/invite/validate.
drop policy if exists "anyone can validate invite code by code string"
  on public.invite_codes;

-- Creating invites must go through /api/invite/create, which enforces
-- invite_codes_remaining. Updating (status, used_by) is server-only too.
drop policy if exists "users can create invite codes" on public.invite_codes;
drop policy if exists "users can update own invite codes" on public.invite_codes;
revoke insert, update, delete on public.invite_codes from anon, authenticated;

-- users ----------------------------------------------------------------------

-- RLS policies can't limit columns, so "users can update own row" let anyone
-- set is_pro, is_student, invite_codes_remaining, gift_months_available,
-- consecutive_checkins etc. on their own row. Rows are created server-side
-- during onboarding, so direct inserts are removed and updates are limited
-- to profile preferences.
drop policy if exists "users can insert own row" on public.users;
revoke insert, update, delete on public.users from anon, authenticated;
grant update (display_name, language, checkin_time)
  on public.users to authenticated;
